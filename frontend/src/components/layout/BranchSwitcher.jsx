import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ChevronDown, ArrowLeftRight } from 'lucide-react';
import { useProperty } from '../../context/PropertyContext';

export default function BranchSwitcher() {
  const { properties, selectedProperty, selectProperty, clearSelectedProperty } = useProperty();
  const [branchDropdownOpen, setBranchDropdownOpen] = useState(false);
  const branchRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    function handleClickOutside(event) {
      if (branchRef.current && !branchRef.current.contains(event.target)) {
        setBranchDropdownOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSwitchBranch = () => {
    setBranchDropdownOpen(false);
    clearSelectedProperty();
    navigate('/select-branch');
  };

  return (
    <div style={{ position: 'relative' }} ref={branchRef}>
      <button
        onClick={() => setBranchDropdownOpen(!branchDropdownOpen)}
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
          padding: '6px 12px',
          backgroundColor: '#F8FAFC',
          border: '1px solid #E2E8F0',
          borderRadius: '8px',
          fontSize: '0.8125rem',
          fontWeight: 600,
          color: '#1E293B',
          cursor: 'pointer'
        }}
      >
        <span>{selectedProperty?.name || 'Select PG'}</span>
        <ChevronDown size={14} style={{ color: '#64748B' }} />
      </button>

      {branchDropdownOpen && (
        <div style={{
          position: 'absolute',
          top: '110%',
          left: 0,
          width: '260px',
          backgroundColor: '#FFFFFF',
          border: '1px solid #E2E8F0',
          borderRadius: '10px',
          boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)',
          padding: '6px',
          zIndex: 100
        }}>
          <div style={{ padding: '6px 10px', fontSize: '0.6875rem', fontWeight: 700, color: '#94A3B8', textTransform: 'uppercase' }}>
            Select Property Branch
          </div>
          {properties.map(p => (
            <button
              key={p.id}
              onClick={() => {
                selectProperty(p);
                setBranchDropdownOpen(false);
              }}
              style={{
                width: '100%',
                padding: '8px 10px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                border: 'none',
                borderRadius: '6px',
                backgroundColor: selectedProperty?.id === p.id ? '#EFF6FF' : 'transparent',
                color: selectedProperty?.id === p.id ? '#2563EB' : '#1E293B',
                fontWeight: selectedProperty?.id === p.id ? 600 : 400,
                cursor: 'pointer',
                textAlign: 'left',
                fontSize: '0.8125rem'
              }}
            >
              <span>{p.name}</span>
              <span style={{ fontSize: '0.6875rem', color: '#94A3B8' }}>{p.propertyCode}</span>
            </button>
          ))}
          <div style={{ height: '1px', backgroundColor: '#E2E8F0', margin: '6px 0' }} />
          <button
            onClick={handleSwitchBranch}
            style={{
              width: '100%',
              padding: '8px 10px',
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              border: 'none',
              borderRadius: '6px',
              backgroundColor: 'transparent',
              color: '#2563EB',
              fontWeight: 600,
              cursor: 'pointer',
              fontSize: '0.8125rem'
            }}
          >
            <ArrowLeftRight size={14} />
            <span>Switch PG / All Branches</span>
          </button>
        </div>
      )}
    </div>
  );
}
