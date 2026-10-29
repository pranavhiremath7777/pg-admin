import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useProperty } from '../../../context/PropertyContext';
import apiClient from '../../../api/client';
import { 
  Bed, 
  Users, 
  Plus, 
  DoorOpen, 
  X, 
  CheckCircle2, 
  Layers, 
  List, 
  Sparkles,
  Wind,
  Bath,
  Sun,
  Search,
  Filter,
  CheckCircle,
  AlertCircle,
  AlertTriangle,
  Phone,
  UserCheck,
  Trash2,
  Pencil,
  ExternalLink,
  Settings
} from 'lucide-react';

export default function BedMatrixPage() {
  const navigate = useNavigate();
  const { selectedProperty } = useProperty();
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(false);
  const [viewMode, setViewMode] = useState('floor'); // 'floor' or 'list'
  const [floorFilter, setFloorFilter] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  
  // Modals & Action state
  const [showAddRoomModal, setShowAddRoomModal] = useState(false);
  const [showEditRoomModal, setShowEditRoomModal] = useState(false);
  const [selectedRoomModal, setSelectedRoomModal] = useState(null);
  const [submittingRoom, setSubmittingRoom] = useState(false);
  const [submittingEditRoom, setSubmittingEditRoom] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);
  const [toastMessage, setToastMessage] = useState(null);

  const [editRoomForm, setEditRoomForm] = useState({
    id: '',
    roomNumber: '',
    floorNumber: 1,
    roomType: 'DOUBLE_SHARING',
    baseRent: 8500,
    hasAirConditioner: false,
    hasAttachedBathroom: true,
    hasBalcony: false
  });

  const showToast = (msg, isError = false) => {
    setToastMessage({ text: msg, isError });
    setTimeout(() => setToastMessage(null), 4000);
  };

  const handleRemoveBed = async (bed) => {
    if (bed.status === 'OCCUPIED' || bed.isOccupied) {
      alert(`Cannot remove Bed ${bed.bedCode}: It is currently occupied by resident ${bed.tenantName || ''}. Please check out the resident first.`);
      return;
    }
    if (!window.confirm(`Are you sure you want to remove Bed ${bed.bedCode || bed.bedNumber} from Room ${selectedRoomModal.roomNumber}?`)) {
      return;
    }

    setActionLoading(true);
    try {
      const res = await apiClient.delete(`/inventory/beds/${bed.id}`);
      if (res.success) {
        showToast(`Bed ${bed.bedCode} removed successfully!`);
        setSelectedRoomModal(prev => ({
          ...prev,
          beds: prev.beds.filter(b => b.id !== bed.id)
        }));
        await fetchRooms();
      } else {
        showToast(res.message || 'Failed to remove bed', true);
      }
    } catch (err) {
      console.error('Failed to remove bed', err);
      showToast(err?.message || 'Could not remove bed', true);
    } finally {
      setActionLoading(false);
    }
  };

  const handleAddBed = async (roomId) => {
    setActionLoading(true);
    try {
      const res = await apiClient.post(`/inventory/rooms/${roomId}/beds`);
      if (res.success) {
        showToast(`Bed ${res.data.bedCode} added to Room ${selectedRoomModal.roomNumber}!`);
        setSelectedRoomModal(prev => ({
          ...prev,
          beds: [...(prev.beds || []), res.data]
        }));
        await fetchRooms();
      } else {
        showToast(res.message || 'Failed to add bed', true);
      }
    } catch (err) {
      console.error('Failed to add bed', err);
      showToast(err?.message || 'Could not add bed', true);
    } finally {
      setActionLoading(false);
    }
  };

  const handleDeleteRoom = async (room) => {
    const hasOccupied = room.beds?.some(b => b.status === 'OCCUPIED' || b.isOccupied);
    if (hasOccupied) {
      alert(`Cannot delete Room ${room.roomNumber}: One or more beds are currently occupied. Please vacate all beds first.`);
      return;
    }
    if (!window.confirm(`Are you sure you want to permanently delete Room ${room.roomNumber} and all its beds? This cannot be undone.`)) {
      return;
    }

    setActionLoading(true);
    try {
      const res = await apiClient.delete(`/inventory/rooms/${room.id}`);
      if (res.success) {
        showToast(`Room ${room.roomNumber} deleted successfully!`);
        setSelectedRoomModal(null);
        await fetchRooms();
      } else {
        showToast(res.message || 'Failed to delete room', true);
      }
    } catch (err) {
      console.error('Failed to delete room', err);
      showToast(err?.message || 'Could not delete room', true);
    } finally {
      setActionLoading(false);
    }
  };

  const [newRoomForm, setNewRoomForm] = useState({
    roomNumber: '',
    floorNumber: 1,
    roomType: 'DOUBLE_SHARING',
    bedCount: 2,
    baseRent: 8500,
    hasAirConditioner: false,
    hasAttachedBathroom: true,
    hasBalcony: false
  });

  const fetchRooms = async () => {
    if (!selectedProperty?.id) return;
    setLoading(true);
    try {
      const res = await apiClient.get('/inventory/rooms', {
        params: { propertyId: selectedProperty.id }
      });
      if (res.success && res.data) {
        setRooms(res.data);
      }
    } catch (err) {
      console.error('Failed to load rooms:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRooms();
  }, [selectedProperty?.id]);

  // Fallback demo rooms
  const rawRooms = rooms.length > 0 ? rooms : [
    { id: '101', roomNumber: '101', floorNumber: 1, capacity: 2, beds: [{ bedCode: 'A', status: 'OCCUPIED', tenantName: 'Aarav Sharma', tenantPhone: '9876500001', monthlyRent: 8500 }, { bedCode: 'B', status: 'OCCUPIED', tenantName: 'Kavita Reddy', tenantPhone: '9876500090', monthlyRent: 8500 }] },
    { id: '102', roomNumber: '102', floorNumber: 1, capacity: 2, beds: [{ bedCode: 'A', status: 'OCCUPIED', tenantName: 'Priya Patel', tenantPhone: '9876500002', monthlyRent: 8500 }, { bedCode: 'B', status: 'OCCUPIED', tenantName: 'Ananya Gupta', tenantPhone: '9876500003', monthlyRent: 8500 }] },
    { id: '201', roomNumber: '201', floorNumber: 2, capacity: 1, beds: [{ bedCode: 'A', status: 'OCCUPIED', tenantName: 'Vikram Malhotra', tenantPhone: '9876500004', monthlyRent: 14000 }] },
    { id: '202', roomNumber: '202', floorNumber: 2, capacity: 3, beds: [{ bedCode: 'A', status: 'AVAILABLE', monthlyRent: 7000 }, { bedCode: 'B', status: 'AVAILABLE', monthlyRent: 7000 }, { bedCode: 'C', status: 'AVAILABLE', monthlyRent: 7000 }] },
    { id: '301', roomNumber: '301', floorNumber: 3, capacity: 2, beds: [{ bedCode: 'A', status: 'AVAILABLE', monthlyRent: 9000 }, { bedCode: 'B', status: 'AVAILABLE', monthlyRent: 9000 }] }
  ];

  // Helper to determine occupancy status
  const getRoomOccupancyState = (room) => {
    const totalBeds = room.beds?.length || room.capacity || 2;
    let occupied = 0;
    if (typeof room.occupiedCount === 'number') {
      occupied = room.occupiedCount;
    } else if (Array.isArray(room.beds)) {
      occupied = room.beds.filter(b => b.status === 'OCCUPIED' || b.isOccupied).length;
    }

    if (occupied === totalBeds && totalBeds > 0) {
      return {
        status: 'Occupied',
        statusCode: 'OCCUPIED',
        bg: '#DCFCE7',
        border: '#BBF7D0',
        badgeBg: '#22C55E',
        badgeText: '#FFFFFF',
        text: '#166534',
        occupied,
        totalBeds
      };
    } else if (occupied > 0) {
      return {
        status: 'Partial',
        statusCode: 'PARTIAL',
        bg: '#FEF3C7',
        border: '#FDE68A',
        badgeBg: '#F59E0B',
        badgeText: '#FFFFFF',
        text: '#92400E',
        occupied,
        totalBeds
      };
    } else {
      return {
        status: 'Vacant',
        statusCode: 'VACANT',
        bg: '#FEE2E2',
        border: '#FECACA',
        badgeBg: '#EF4444',
        badgeText: '#FFFFFF',
        text: '#991B1B',
        occupied: 0,
        totalBeds
      };
    }
  };

  // Compute Metrics
  const totalRoomsCount = rawRooms.length;
  const totalBedsCount = rawRooms.reduce((acc, r) => acc + (r.beds?.length || r.capacity || 2), 0);
  const totalOccupiedBedsCount = rawRooms.reduce((acc, r) => {
    return acc + (r.beds ? r.beds.filter(b => b.status === 'OCCUPIED' || b.isOccupied).length : (r.occupiedCount || 0));
  }, 0);
  const totalAvailableBedsCount = Math.max(0, totalBedsCount - totalOccupiedBedsCount);
  const occupancyPercentage = totalBedsCount > 0 ? Math.round((totalOccupiedBedsCount / totalBedsCount) * 100) : 0;

  // Filter rooms by search, floor, and status
  const filteredRooms = rawRooms.filter(room => {
    if (floorFilter !== 'ALL' && room.floorNumber !== Number(floorFilter)) {
      return false;
    }
    const state = getRoomOccupancyState(room);
    if (statusFilter !== 'ALL' && state.status.toUpperCase() !== statusFilter.toUpperCase()) {
      return false;
    }
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      const matchRoom = room.roomNumber.toLowerCase().includes(q);
      const matchResident = room.beds?.some(b => b.tenantName && b.tenantName.toLowerCase().includes(q));
      if (!matchRoom && !matchResident) return false;
    }
    return true;
  });

  // Configured building floors from Property Settings
  const propertyTotalFloors = selectedProperty?.totalFloors && selectedProperty.totalFloors > 0 
    ? selectedProperty.totalFloors 
    : 3;

  // Maximum floor observed across existing rooms (shows legacy/orphaned rooms so they can be inspected/fixed)
  const maxObservedFloor = rawRooms.length > 0 
    ? Math.max(...rawRooms.map(r => r.floorNumber || 1)) 
    : propertyTotalFloors;

  const maxFloorToDisplay = Math.max(propertyTotalFloors, maxObservedFloor);
  const allFloorNumbers = Array.from({ length: maxFloorToDisplay }, (_, i) => i + 1);

  // Group filtered rooms by floor
  const floorsMap = filteredRooms.reduce((acc, room) => {
    const fl = room.floorNumber || 1;
    if (!acc[fl]) acc[fl] = [];
    acc[fl].push(room);
    return acc;
  }, {});

  const displayedFloorNumbers = Object.keys(floorsMap).sort((a, b) => Number(a) - Number(b));

  const handleCreateRoom = async (e) => {
    e.preventDefault();
    if (!selectedProperty?.id) return;

    if (Number(newRoomForm.floorNumber) < 1 || Number(newRoomForm.floorNumber) > propertyTotalFloors) {
      showToast(`Cannot create room: Floor ${newRoomForm.floorNumber} exceeds building's configured capacity (${propertyTotalFloors} floors). Update Total Building Floors in Settings first.`, true);
      return;
    }

    setSubmittingRoom(true);
    try {
      const res = await apiClient.post('/inventory/rooms', {
        ...newRoomForm,
        propertyId: selectedProperty.id
      });
      if (res.success) {
        showToast(`Room ${newRoomForm.roomNumber} created successfully on Floor ${newRoomForm.floorNumber}!`);
        await fetchRooms();
        setShowAddRoomModal(false);
        setNewRoomForm({
          roomNumber: '',
          floorNumber: 1,
          roomType: 'DOUBLE_SHARING',
          bedCount: 2,
          baseRent: 8500,
          hasAirConditioner: false,
          hasAttachedBathroom: true,
          hasBalcony: false
        });
      } else {
        showToast(res.message || 'Error adding room', true);
      }
    } catch (err) {
      showToast('Error adding room: ' + (err.message || 'Unknown error'), true);
    } finally {
      setSubmittingRoom(false);
    }
  };

  const handleUpdateRoom = async (e) => {
    e.preventDefault();
    if (!editRoomForm.id) return;

    if (Number(editRoomForm.floorNumber) < 1 || Number(editRoomForm.floorNumber) > propertyTotalFloors) {
      showToast(`Floor ${editRoomForm.floorNumber} is invalid. This building only has ${propertyTotalFloors} floor(s) configured.`, true);
      return;
    }

    setSubmittingEditRoom(true);
    try {
      const res = await apiClient.put(`/inventory/rooms/${editRoomForm.id}`, editRoomForm);
      if (res.success) {
        showToast(`Room ${editRoomForm.roomNumber} updated successfully!`);
        setShowEditRoomModal(false);
        setSelectedRoomModal(null);
        await fetchRooms();
      } else {
        showToast(res.message || 'Error updating room', true);
      }
    } catch (err) {
      showToast('Error updating room: ' + (err.message || 'Unknown error'), true);
    } finally {
      setSubmittingEditRoom(false);
    }
  };

  return (
    <div style={{ maxWidth: '1240px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '20px' }}>
      {/* 1. Header Row (Screen 5) */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: '16px'
      }}>
        <div>
          <h1 style={{ fontSize: '1.5rem', fontWeight: 800, color: '#0F172A', margin: 0, letterSpacing: '-0.02em' }}>
            Rooms & Bed Matrix
          </h1>
          <p style={{ fontSize: '0.8125rem', color: '#64748B', marginTop: '4px' }}>
            Interactive bed inventory and occupancy map for {selectedProperty?.name || 'this property'}
          </p>
        </div>

        <button
          onClick={() => {
            const initialFloor = floorFilter !== 'ALL' && Number(floorFilter) <= propertyTotalFloors 
              ? Number(floorFilter) 
              : 1;
            setNewRoomForm(prev => ({ ...prev, floorNumber: initialFloor }));
            setShowAddRoomModal(true);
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
          <Plus size={16} strokeWidth={2.5} />
          <span>Add Room</span>
        </button>
      </div>

      {/* Floating Action Toast */}
      {toastMessage && (
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '10px',
          padding: '12px 18px',
          backgroundColor: toastMessage.isError ? '#FEF2F2' : '#F0FDF4',
          color: toastMessage.isError ? '#991B1B' : '#166534',
          border: `1px solid ${toastMessage.isError ? '#FECACA' : '#BBF7D0'}`,
          borderRadius: '10px',
          fontSize: '0.875rem',
          fontWeight: 600,
          boxShadow: '0 4px 6px -1px rgba(0,0,0,0.05)'
        }}>
          {toastMessage.isError ? <AlertCircle size={18} /> : <CheckCircle2 size={18} />}
          <span>{toastMessage.text}</span>
        </div>
      )}

      {/* 2. KPI Summary Bar (4 Metrics Cards) */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
        gap: '14px'
      }}>
        <div style={{
          backgroundColor: '#FFFFFF',
          borderRadius: '12px',
          padding: '16px 20px',
          border: '1px solid #E2E8F0',
          boxShadow: '0 1px 2px rgba(0,0,0,0.03)'
        }}>
          <div style={{ fontSize: '0.75rem', fontWeight: 600, color: '#64748B', textTransform: 'uppercase' }}>Total Rooms</div>
          <div style={{ fontSize: '1.5rem', fontWeight: 800, color: '#0F172A', marginTop: '4px' }}>{totalRoomsCount}</div>
          <div style={{ fontSize: '0.75rem', color: '#64748B', marginTop: '2px' }}>Across {allFloorNumbers.length} floors</div>
        </div>

        <div style={{
          backgroundColor: '#FFFFFF',
          borderRadius: '12px',
          padding: '16px 20px',
          border: '1px solid #E2E8F0',
          boxShadow: '0 1px 2px rgba(0,0,0,0.03)'
        }}>
          <div style={{ fontSize: '0.75rem', fontWeight: 600, color: '#64748B', textTransform: 'uppercase' }}>Total Beds</div>
          <div style={{ fontSize: '1.5rem', fontWeight: 800, color: '#2563EB', marginTop: '4px' }}>{totalBedsCount}</div>
          <div style={{ fontSize: '0.75rem', color: '#64748B', marginTop: '2px' }}>Inventory capacity</div>
        </div>

        <div style={{
          backgroundColor: '#FFFFFF',
          borderRadius: '12px',
          padding: '16px 20px',
          border: '1px solid #E2E8F0',
          boxShadow: '0 1px 2px rgba(0,0,0,0.03)'
        }}>
          <div style={{ fontSize: '0.75rem', fontWeight: 600, color: '#64748B', textTransform: 'uppercase' }}>Occupied Beds</div>
          <div style={{ fontSize: '1.5rem', fontWeight: 800, color: '#166534', marginTop: '4px' }}>{totalOccupiedBedsCount}</div>
          <div style={{ fontSize: '0.75rem', color: '#166534', marginTop: '2px', fontWeight: 500 }}>Active residents staying</div>
        </div>

        <div style={{
          backgroundColor: '#FFFFFF',
          borderRadius: '12px',
          padding: '16px 20px',
          border: '1px solid #E2E8F0',
          boxShadow: '0 1px 2px rgba(0,0,0,0.03)'
        }}>
          <div style={{ fontSize: '0.75rem', fontWeight: 600, color: '#64748B', textTransform: 'uppercase' }}>Occupancy Rate</div>
          <div style={{ fontSize: '1.5rem', fontWeight: 800, color: '#D97706', marginTop: '4px' }}>{occupancyPercentage}%</div>
          <div style={{ fontSize: '0.75rem', color: '#64748B', marginTop: '2px' }}>{totalAvailableBedsCount} beds vacant</div>
        </div>
      </div>

      {/* 3. Controls & Filter Bar (Screen 5) */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: '12px'
      }}>
        {/* Floor Tabs Filter */}
        <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
          <button
            onClick={() => setFloorFilter('ALL')}
            style={{
              padding: '6px 14px',
              borderRadius: '8px',
              border: floorFilter === 'ALL' ? '1px solid #2563EB' : '1px solid #E2E8F0',
              backgroundColor: floorFilter === 'ALL' ? '#2563EB' : '#FFFFFF',
              color: floorFilter === 'ALL' ? '#FFFFFF' : '#64748B',
              fontSize: '0.8125rem',
              fontWeight: 600,
              cursor: 'pointer'
            }}
          >
            All Floors
          </button>
          {allFloorNumbers.map(fl => {
            const isExceeding = Number(fl) > propertyTotalFloors;
            return (
              <button
                key={fl}
                onClick={() => setFloorFilter(String(fl))}
                style={{
                  padding: '6px 14px',
                  borderRadius: '8px',
                  border: floorFilter === String(fl) 
                    ? '1px solid #2563EB' 
                    : (isExceeding ? '1px solid #FCD34D' : '1px solid #E2E8F0'),
                  backgroundColor: floorFilter === String(fl) 
                    ? '#2563EB' 
                    : (isExceeding ? '#FFFBEB' : '#FFFFFF'),
                  color: floorFilter === String(fl) 
                    ? '#FFFFFF' 
                    : (isExceeding ? '#B45309' : '#64748B'),
                  fontSize: '0.8125rem',
                  fontWeight: 600,
                  cursor: 'pointer',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '5px'
                }}
              >
                {isExceeding && <AlertTriangle size={13} style={{ color: floorFilter === String(fl) ? '#FFFFFF' : '#D97706' }} />}
                <span>Floor {fl}</span>
              </button>
            );
          })}
        </div>

        {/* View Switcher & Search Input */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
          {/* Search Input */}
          <div style={{ position: 'relative', width: '220px' }}>
            <Search size={14} style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', color: '#94A3B8' }} />
            <input
              type="text"
              placeholder="Search room or resident..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              style={{
                width: '100%',
                padding: '7px 10px 7px 30px',
                backgroundColor: '#FFFFFF',
                border: '1px solid #E2E8F0',
                borderRadius: '8px',
                fontSize: '0.8125rem',
                outline: 'none',
                color: '#0F172A'
              }}
            />
          </div>

          {/* View Toggles (Floor vs List) */}
          <div style={{ display: 'flex', gap: '6px' }}>
            <button
              onClick={() => setViewMode('floor')}
              style={{
                padding: '7px 14px',
                borderRadius: '8px',
                border: viewMode === 'floor' ? '1px solid #2563EB' : '1px solid #E2E8F0',
                backgroundColor: viewMode === 'floor' ? '#2563EB' : '#FFFFFF',
                color: viewMode === 'floor' ? '#FFFFFF' : '#64748B',
                fontSize: '0.8125rem',
                fontWeight: 600,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '6px'
              }}
            >
              <Layers size={14} />
              <span>Floor View</span>
            </button>

            <button
              onClick={() => setViewMode('list')}
              style={{
                padding: '7px 14px',
                borderRadius: '8px',
                border: viewMode === 'list' ? '1px solid #2563EB' : '1px solid #E2E8F0',
                backgroundColor: viewMode === 'list' ? '#2563EB' : '#FFFFFF',
                color: viewMode === 'list' ? '#FFFFFF' : '#64748B',
                fontSize: '0.8125rem',
                fontWeight: 600,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '6px'
              }}
            >
              <List size={14} />
              <span>List View</span>
            </button>
          </div>
        </div>
      </div>

      {/* 4. Legend Bar (Screen 5) */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '10px 16px',
        backgroundColor: '#F8FAFC',
        borderRadius: '8px',
        border: '1px solid #E2E8F0',
        fontSize: '0.8125rem',
        color: '#475569'
      }}>
        <div style={{ fontWeight: 600 }}>Occupancy Legend:</div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '20px', fontWeight: 500 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <span style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: '#22C55E' }} />
            <span>Occupied (100% full)</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <span style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: '#F59E0B' }} />
            <span>Partial (1+ vacant bed)</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <span style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: '#EF4444' }} />
            <span>Vacant (Entire room available)</span>
          </div>
        </div>
      </div>

      {/* 5. Main Content: Floor View or List View */}
      {viewMode === 'floor' ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          {displayedFloorNumbers.map(floorNum => {
            const floorRooms = floorsMap[floorNum];
            return (
              <div key={floorNum} style={{
                backgroundColor: '#FFFFFF',
                borderRadius: '12px',
                padding: '20px',
                border: '1px solid #E2E8F0',
                boxShadow: '0 1px 3px rgba(0,0,0,0.03)'
              }}>
                {/* Floor Heading with Rooms count */}
                <div style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  marginBottom: '16px',
                  paddingBottom: '10px',
                  borderBottom: '1px solid #F1F5F9'
                }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
                    <h3 style={{
                      fontSize: '1.0625rem',
                      fontWeight: 700,
                      color: '#0F172A',
                      margin: 0,
                      display: 'flex',
                      alignItems: 'center',
                      gap: '8px'
                    }}>
                      Floor {floorNum}
                    </h3>
                    {Number(floorNum) > propertyTotalFloors && (
                      <span style={{
                        fontSize: '0.75rem',
                        fontWeight: 600,
                        backgroundColor: '#FEF3C7',
                        color: '#92400E',
                        border: '1px solid #FDE68A',
                        padding: '2px 8px',
                        borderRadius: '6px',
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '4px'
                      }}>
                        <AlertTriangle size={12} /> Exceeds building capacity ({propertyTotalFloors} floors)
                      </span>
                    )}
                  </div>
                  <span style={{ fontSize: '0.8125rem', color: '#64748B', fontWeight: 500 }}>
                    {floorRooms.length} {floorRooms.length === 1 ? 'room' : 'rooms'} on this floor
                  </span>
                </div>

                {/* Rooms Grid (Screen 5 Cards) */}
                <div style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))',
                  gap: '14px'
                }}>
                  {floorRooms.map(room => {
                    const state = getRoomOccupancyState(room);
                    return (
                      <div
                        key={room.id}
                        onClick={() => setSelectedRoomModal(room)}
                        style={{
                          backgroundColor: state.bg,
                          border: `1.5px solid ${state.border}`,
                          borderRadius: '12px',
                          padding: '16px',
                          display: 'flex',
                          flexDirection: 'column',
                          justifyContent: 'space-between',
                          gap: '12px',
                          cursor: 'pointer',
                          transition: 'all 0.15s ease',
                          boxShadow: '0 1px 2px rgba(0, 0, 0, 0.04)'
                        }}
                        onMouseEnter={(e) => {
                          e.currentTarget.style.transform = 'translateY(-2px)';
                          e.currentTarget.style.boxShadow = '0 6px 12px rgba(0, 0, 0, 0.06)';
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.transform = 'translateY(0)';
                          e.currentTarget.style.boxShadow = '0 1px 2px rgba(0, 0, 0, 0.04)';
                        }}
                      >
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                          <span style={{ fontSize: '1.125rem', fontWeight: 800, color: '#0F172A' }}>
                            {room.roomNumber}
                          </span>
                          <span style={{
                            padding: '2px 8px',
                            backgroundColor: state.badgeBg,
                            color: state.badgeText,
                            borderRadius: '12px',
                            fontSize: '0.6875rem',
                            fontWeight: 700
                          }}>
                            {state.occupied}/{state.totalBeds}
                          </span>
                        </div>

                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: '0.8125rem' }}>
                          <span style={{ color: '#475569', fontWeight: 600 }}>
                            {state.totalBeds} Beds
                          </span>
                          <span style={{ color: state.text, fontWeight: 700, fontSize: '0.75rem' }}>
                            {state.status}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}

          {displayedFloorNumbers.length === 0 && (
            <div style={{
              backgroundColor: '#FFFFFF',
              borderRadius: '12px',
              padding: '48px 20px',
              textAlign: 'center',
              border: '1px solid #E2E8F0',
              color: '#64748B'
            }}>
              <DoorOpen size={36} style={{ color: '#94A3B8', marginBottom: '8px' }} />
              <p style={{ fontWeight: 600, fontSize: '1rem', color: '#0F172A' }}>No rooms match the selected filters</p>
              <p style={{ fontSize: '0.8125rem', marginTop: '4px' }}>Try switching floors or clearing your search query.</p>
            </div>
          )}
        </div>
      ) : (
        /* List View */
        <div style={{
          backgroundColor: '#FFFFFF',
          borderRadius: '12px',
          border: '1px solid #E2E8F0',
          overflow: 'hidden',
          boxShadow: '0 1px 3px rgba(0,0,0,0.04)'
        }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
            <thead>
              <tr style={{ backgroundColor: '#F8FAFC', borderBottom: '1px solid #E2E8F0' }}>
                <th style={{ padding: '12px 20px', fontSize: '0.75rem', fontWeight: 600, color: '#64748B', textTransform: 'uppercase' }}>Room No.</th>
                <th style={{ padding: '12px 20px', fontSize: '0.75rem', fontWeight: 600, color: '#64748B', textTransform: 'uppercase' }}>Floor</th>
                <th style={{ padding: '12px 20px', fontSize: '0.75rem', fontWeight: 600, color: '#64748B', textTransform: 'uppercase' }}>Bed Capacity</th>
                <th style={{ padding: '12px 20px', fontSize: '0.75rem', fontWeight: 600, color: '#64748B', textTransform: 'uppercase' }}>Occupancy</th>
                <th style={{ padding: '12px 20px', fontSize: '0.75rem', fontWeight: 600, color: '#64748B', textTransform: 'uppercase' }}>Status</th>
                <th style={{ padding: '12px 20px', fontSize: '0.75rem', fontWeight: 600, color: '#64748B', textTransform: 'uppercase', textAlign: 'center' }}>Action</th>
              </tr>
            </thead>
            <tbody>
              {filteredRooms.map((room, idx) => {
                const state = getRoomOccupancyState(room);
                return (
                  <tr
                    key={room.id}
                    onClick={() => setSelectedRoomModal(room)}
                    style={{
                      borderBottom: idx < filteredRooms.length - 1 ? '1px solid #F1F5F9' : 'none',
                      cursor: 'pointer',
                      transition: 'background-color 0.1s'
                    }}
                    onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#F8FAFC'}
                    onMouseLeave={(e) => e.currentTarget.style.backgroundColor = '#FFFFFF'}
                  >
                    <td style={{ padding: '14px 20px', fontWeight: 700, color: '#0F172A' }}>Room {room.roomNumber}</td>
                    <td style={{ padding: '14px 20px', color: '#475569' }}>Floor {room.floorNumber || 1}</td>
                    <td style={{ padding: '14px 20px', color: '#475569' }}>{state.totalBeds} Beds</td>
                    <td style={{ padding: '14px 20px', color: '#475569' }}>{state.occupied} of {state.totalBeds} occupied</td>
                    <td style={{ padding: '14px 20px' }}>
                      <span style={{
                        padding: '3px 10px',
                        borderRadius: '12px',
                        fontSize: '0.75rem',
                        fontWeight: 600,
                        backgroundColor: state.bg,
                        color: state.text
                      }}>
                        {state.status}
                      </span>
                    </td>
                    <td style={{ padding: '14px 20px', textAlign: 'center' }}>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedRoomModal(room);
                        }}
                        style={{
                          padding: '5px 12px',
                          backgroundColor: '#EFF6FF',
                          color: '#2563EB',
                          border: '1px solid #DBEAFE',
                          borderRadius: '6px',
                          fontSize: '0.75rem',
                          fontWeight: 600,
                          cursor: 'pointer'
                        }}
                      >
                        Inspect
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* 6. Detailed Room Inspection Modal with Resident Details */}
      {selectedRoomModal && (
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
          zIndex: 1000
        }}>
          <div style={{
            backgroundColor: '#FFFFFF',
            borderRadius: '16px',
            maxWidth: '500px',
            width: '100%',
            padding: '26px',
            boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1)'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '18px' }}>
              <div>
                <h3 style={{ fontSize: '1.25rem', fontWeight: 800, color: '#0F172A', margin: 0 }}>
                  Room {selectedRoomModal.roomNumber}
                </h3>
                <p style={{ fontSize: '0.8125rem', color: '#64748B', marginTop: '3px' }}>
                  Floor {selectedRoomModal.floorNumber || 1} • {selectedProperty?.name}
                </p>
              </div>
              <button onClick={() => setSelectedRoomModal(null)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#94A3B8' }}>
                <X size={20} />
              </button>
            </div>

            {Number(selectedRoomModal.floorNumber) > propertyTotalFloors && (
              <div style={{
                padding: '12px 14px',
                backgroundColor: '#FEF2F2',
                borderRadius: '8px',
                border: '1px solid #FECACA',
                color: '#991B1B',
                fontSize: '0.8125rem',
                display: 'flex',
                alignItems: 'flex-start',
                gap: '10px',
                marginBottom: '14px',
                lineHeight: 1.4
              }}>
                <AlertTriangle size={18} style={{ flexShrink: 0, marginTop: '2px', color: '#DC2626' }} />
                <div>
                  <strong>Floor Mismatch:</strong> This room is on Floor {selectedRoomModal.floorNumber}, but {selectedProperty?.name || 'this property'} only has <strong>{propertyTotalFloors} floor(s)</strong> configured in Settings. You can click <strong>Edit / Relocate</strong> below to move it to a valid floor (Floor 1–{propertyTotalFloors}), or delete this room.
                </div>
              </div>
            )}

            <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              {/* Room specs */}
              <div style={{ padding: '14px', backgroundColor: '#F8FAFC', borderRadius: '10px', fontSize: '0.8125rem', border: '1px solid #E2E8F0' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                  <span style={{ color: '#64748B' }}>Sharing Type:</span>
                  <span style={{ fontWeight: 600, color: '#0F172A' }}>
                    {selectedRoomModal.roomType ? selectedRoomModal.roomType.replace('_', ' ') : `${selectedRoomModal.beds?.length || 2} Sharing`}
                  </span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                  <span style={{ color: '#64748B' }}>Total Capacity:</span>
                  <span style={{ fontWeight: 600, color: '#0F172A' }}>
                    {selectedRoomModal.beds?.length || selectedRoomModal.capacity || 2} Beds
                  </span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                  <span style={{ color: '#64748B' }}>Base Monthly Rent:</span>
                  <span style={{ fontWeight: 600, color: '#2563EB' }}>
                    ₹{(selectedRoomModal.baseRentPerBed || selectedRoomModal.beds?.[0]?.monthlyRent || 8500).toLocaleString('en-IN')} / bed
                  </span>
                </div>
                
                {/* Amenities pills */}
                <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', marginTop: '10px' }}>
                  {selectedRoomModal.hasAirConditioner && (
                    <span style={{ padding: '3px 8px', borderRadius: '6px', backgroundColor: '#EFF6FF', color: '#2563EB', fontSize: '0.75rem', fontWeight: 600, display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                      <Wind size={12} /> AC
                    </span>
                  )}
                  {selectedRoomModal.hasAttachedBathroom && (
                    <span style={{ padding: '3px 8px', borderRadius: '6px', backgroundColor: '#F0FDF4', color: '#166534', fontSize: '0.75rem', fontWeight: 600, display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                      <Bath size={12} /> Attached Bath
                    </span>
                  )}
                  {selectedRoomModal.hasBalcony && (
                    <span style={{ padding: '3px 8px', borderRadius: '6px', backgroundColor: '#FAF5FF', color: '#7E22CE', fontSize: '0.75rem', fontWeight: 600, display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                      <Sun size={12} /> Balcony
                    </span>
                  )}
                </div>
              </div>

              {/* Beds list with real resident names */}
              <div>
                <h4 style={{ fontSize: '0.875rem', fontWeight: 700, color: '#0F172A', marginBottom: '10px' }}>
                  Beds Allocation & Residents:
                </h4>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  {(selectedRoomModal.beds && selectedRoomModal.beds.length > 0
                    ? selectedRoomModal.beds
                    : [
                        { bedCode: 'A', status: 'OCCUPIED', tenantName: 'Aarav Sharma', tenantPhone: '9876500001', monthlyRent: 8500 },
                        { bedCode: 'B', status: 'AVAILABLE', monthlyRent: 8500 }
                      ]
                  ).map((bed) => {
                    const isOcc = bed.status === 'OCCUPIED' || bed.isOccupied;
                    return (
                      <div key={bed.id || bed.bedCode} style={{
                        padding: '12px 14px',
                        borderRadius: '8px',
                        border: '1px solid #E2E8F0',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        fontSize: '0.8125rem',
                        backgroundColor: '#FFFFFF'
                      }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                          <Bed size={18} style={{ color: isOcc ? '#166534' : '#64748B' }} />
                          <div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                              <span style={{ fontWeight: 700, color: '#0F172A' }}>Bed {bed.bedCode || bed.bedNumber}</span>
                              <span style={{ fontSize: '0.75rem', color: '#64748B' }}>
                                (₹{(bed.monthlyRent || 8500).toLocaleString('en-IN')}/mo)
                              </span>
                            </div>
                            {isOcc && bed.tenantName ? (
                              <div style={{ fontSize: '0.75rem', color: '#166534', fontWeight: 600, marginTop: '2px', display: 'flex', alignItems: 'center', gap: '4px' }}>
                                <UserCheck size={12} />
                                <span>{bed.tenantName}</span>
                                {bed.tenantPhone && <span style={{ color: '#64748B', fontWeight: 400 }}>• {bed.tenantPhone}</span>}
                              </div>
                            ) : !isOcc ? (
                              <div style={{ fontSize: '0.75rem', color: '#64748B', marginTop: '2px' }}>
                                Vacant & ready for assignment
                              </div>
                            ) : null}
                          </div>
                        </div>

                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                          <span style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '5px',
                            padding: '3px 10px',
                            borderRadius: '12px',
                            fontSize: '0.75rem',
                            fontWeight: 600,
                            backgroundColor: isOcc ? '#DCFCE7' : '#F1F5F9',
                            color: isOcc ? '#166534' : '#475569'
                          }}>
                            <span style={{
                              width: '6px',
                              height: '6px',
                              borderRadius: '50%',
                              backgroundColor: isOcc ? '#22C55E' : '#94A3B8'
                            }} />
                            {isOcc ? 'Occupied' : 'Available'}
                          </span>

                          {!isOcc && (
                            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                              <button
                                onClick={() => {
                                  setSelectedRoomModal(null);
                                  navigate('/residents');
                                }}
                                style={{
                                  padding: '4px 8px',
                                  backgroundColor: '#EFF6FF',
                                  color: '#2563EB',
                                  border: '1px solid #DBEAFE',
                                  borderRadius: '6px',
                                  fontSize: '0.6875rem',
                                  fontWeight: 600,
                                  cursor: 'pointer'
                                }}
                              >
                                + Onboard
                              </button>
                              <button
                                onClick={() => handleRemoveBed(bed)}
                                disabled={actionLoading}
                                title="Remove Bed"
                                style={{
                                  padding: '4px 8px',
                                  backgroundColor: '#FEF2F2',
                                  color: '#DC2626',
                                  border: '1px solid #FCA5A5',
                                  borderRadius: '6px',
                                  fontSize: '0.6875rem',
                                  fontWeight: 600,
                                  cursor: actionLoading ? 'not-allowed' : 'pointer',
                                  display: 'flex',
                                  alignItems: 'center',
                                  gap: '4px'
                                }}
                              >
                                <Trash2 size={12} />
                                <span>Remove</span>
                              </button>
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Add Bed to Room Button */}
                <div style={{ marginTop: '10px' }}>
                  <button
                    onClick={() => handleAddBed(selectedRoomModal.id)}
                    disabled={actionLoading}
                    style={{
                      width: '100%',
                      padding: '8px 12px',
                      backgroundColor: '#F8FAFC',
                      color: '#2563EB',
                      border: '1px dashed #CBD5E1',
                      borderRadius: '8px',
                      fontSize: '0.8125rem',
                      fontWeight: 600,
                      cursor: actionLoading ? 'not-allowed' : 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '6px'
                    }}
                  >
                    <Plus size={14} />
                    <span>Add Another Bed to Room {selectedRoomModal.roomNumber}</span>
                  </button>
                </div>
              </div>

              {/* Modal Footer Actions */}
              <div style={{ display: 'flex', gap: '10px', marginTop: '12px' }}>
                <button
                  onClick={() => {
                    setEditRoomForm({
                      id: selectedRoomModal.id,
                      roomNumber: selectedRoomModal.roomNumber,
                      floorNumber: Math.min(selectedRoomModal.floorNumber || 1, propertyTotalFloors),
                      roomType: selectedRoomModal.roomType || 'DOUBLE_SHARING',
                      baseRent: selectedRoomModal.baseRentPerBed || 8500,
                      hasAirConditioner: !!selectedRoomModal.hasAirConditioner,
                      hasAttachedBathroom: selectedRoomModal.hasAttachedBathroom !== false,
                      hasBalcony: !!selectedRoomModal.hasBalcony
                    });
                    setShowEditRoomModal(true);
                  }}
                  disabled={actionLoading}
                  style={{
                    padding: '10px 14px',
                    backgroundColor: '#F8FAFC',
                    color: '#334155',
                    border: '1px solid #CBD5E1',
                    borderRadius: '8px',
                    fontWeight: 600,
                    fontSize: '0.8125rem',
                    cursor: actionLoading ? 'not-allowed' : 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px'
                  }}
                >
                  <Pencil size={15} />
                  <span>Edit / Relocate</span>
                </button>
                {(!selectedRoomModal.beds?.some(b => b.status === 'OCCUPIED' || b.isOccupied)) && (
                  <button
                    onClick={() => handleDeleteRoom(selectedRoomModal)}
                    disabled={actionLoading}
                    style={{
                      padding: '10px 14px',
                      backgroundColor: '#FEF2F2',
                      color: '#DC2626',
                      border: '1px solid #FCA5A5',
                      borderRadius: '8px',
                      fontWeight: 600,
                      fontSize: '0.8125rem',
                      cursor: actionLoading ? 'not-allowed' : 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '6px'
                    }}
                  >
                    <Trash2 size={15} />
                    <span>Delete Room</span>
                  </button>
                )}
                <button
                  onClick={() => setSelectedRoomModal(null)}
                  style={{
                    flex: 1,
                    padding: '10px',
                    backgroundColor: '#2563EB',
                    color: '#FFFFFF',
                    border: 'none',
                    borderRadius: '8px',
                    fontWeight: 600,
                    fontSize: '0.875rem',
                    cursor: 'pointer'
                  }}
                >
                  Close Details
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 7. Add New Room Modal */}
      {showAddRoomModal && (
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
          zIndex: 1000
        }}>
          <div style={{
            backgroundColor: '#FFFFFF',
            borderRadius: '16px',
            maxWidth: '460px',
            width: '100%',
            padding: '28px',
            boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1)'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '20px' }}>
              <h3 style={{ fontSize: '1.25rem', fontWeight: 800, color: '#0F172A', margin: 0 }}>
                Add New Room
              </h3>
              <button onClick={() => setShowAddRoomModal(false)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#94A3B8' }}>
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleCreateRoom} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.8125rem', fontWeight: 600, color: '#334155', marginBottom: '6px' }}>
                  Room Number *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. 203 or 302"
                  value={newRoomForm.roomNumber}
                  onChange={(e) => setNewRoomForm({ ...newRoomForm, roomNumber: e.target.value })}
                  style={{ width: '100%', padding: '9px 12px', border: '1px solid #CBD5E1', borderRadius: '8px', fontSize: '0.875rem', outline: 'none' }}
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '6px' }}>
                    <label style={{ fontSize: '0.8125rem', fontWeight: 600, color: '#334155' }}>
                      Floor Number *
                    </label>
                    <span style={{ fontSize: '0.725rem', color: '#64748B' }}>
                      Max: Floor {propertyTotalFloors}
                    </span>
                  </div>
                  <select
                    required
                    value={newRoomForm.floorNumber}
                    onChange={(e) => setNewRoomForm({ ...newRoomForm, floorNumber: Number(e.target.value) })}
                    style={{ width: '100%', padding: '9px 12px', border: '1px solid #CBD5E1', borderRadius: '8px', fontSize: '0.875rem', outline: 'none', backgroundColor: '#FFFFFF' }}
                  >
                    {Array.from({ length: propertyTotalFloors }, (_, i) => i + 1).map(fl => (
                      <option key={fl} value={fl}>
                        Floor {fl} {fl === 1 ? '(Ground / 1st)' : ''}
                      </option>
                    ))}
                  </select>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: '4px' }}>
                    <span style={{ fontSize: '0.7rem', color: '#64748B' }}>
                      Building has {propertyTotalFloors} floor{propertyTotalFloors > 1 ? 's' : ''}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setShowAddRoomModal(false);
                        navigate('/settings');
                      }}
                      style={{
                        background: 'none',
                        border: 'none',
                        padding: 0,
                        fontSize: '0.7rem',
                        color: '#2563EB',
                        fontWeight: 600,
                        cursor: 'pointer',
                        textDecoration: 'underline'
                      }}
                    >
                      Change in Settings →
                    </button>
                  </div>
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '0.8125rem', fontWeight: 600, color: '#334155', marginBottom: '6px' }}>
                    Bed Capacity *
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="6"
                    required
                    value={newRoomForm.bedCount}
                    onChange={(e) => setNewRoomForm({ ...newRoomForm, bedCount: Number(e.target.value) })}
                    style={{ width: '100%', padding: '9px 12px', border: '1px solid #CBD5E1', borderRadius: '8px', fontSize: '0.875rem', outline: 'none' }}
                  />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '0.8125rem', fontWeight: 600, color: '#334155', marginBottom: '6px' }}>
                    Room Sharing Type
                  </label>
                  <select
                    value={newRoomForm.roomType}
                    onChange={(e) => setNewRoomForm({ ...newRoomForm, roomType: e.target.value })}
                    style={{ width: '100%', padding: '9px 12px', border: '1px solid #CBD5E1', borderRadius: '8px', fontSize: '0.875rem', outline: 'none', backgroundColor: '#FFFFFF' }}
                  >
                    <option value="SINGLE">Single Room</option>
                    <option value="DOUBLE_SHARING">Double Sharing</option>
                    <option value="TRIPLE_SHARING">Triple Sharing</option>
                    <option value="FOUR_SHARING">Four Sharing</option>
                  </select>
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '0.8125rem', fontWeight: 600, color: '#334155', marginBottom: '6px' }}>
                    Base Rent / Bed (₹)
                  </label>
                  <input
                    type="number"
                    value={newRoomForm.baseRent}
                    onChange={(e) => setNewRoomForm({ ...newRoomForm, baseRent: Number(e.target.value) })}
                    style={{ width: '100%', padding: '9px 12px', border: '1px solid #CBD5E1', borderRadius: '8px', fontSize: '0.875rem', outline: 'none' }}
                  />
                </div>
              </div>

              {/* Amenities checkboxes */}
              <div>
                <label style={{ display: 'block', fontSize: '0.8125rem', fontWeight: 600, color: '#334155', marginBottom: '6px' }}>
                  Room Amenities
                </label>
                <div style={{ display: 'flex', gap: '16px' }}>
                  <label style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.8125rem', color: '#475569', cursor: 'pointer' }}>
                    <input
                      type="checkbox"
                      checked={newRoomForm.hasAirConditioner}
                      onChange={(e) => setNewRoomForm({ ...newRoomForm, hasAirConditioner: e.target.checked })}
                    />
                    Air Conditioner
                  </label>
                  <label style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.8125rem', color: '#475569', cursor: 'pointer' }}>
                    <input
                      type="checkbox"
                      checked={newRoomForm.hasAttachedBathroom}
                      onChange={(e) => setNewRoomForm({ ...newRoomForm, hasAttachedBathroom: e.target.checked })}
                    />
                    Attached Bath
                  </label>
                  <label style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.8125rem', color: '#475569', cursor: 'pointer' }}>
                    <input
                      type="checkbox"
                      checked={newRoomForm.hasBalcony}
                      onChange={(e) => setNewRoomForm({ ...newRoomForm, hasBalcony: e.target.checked })}
                    />
                    Balcony
                  </label>
                </div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '10px' }}>
                <button
                  type="button"
                  onClick={() => setShowAddRoomModal(false)}
                  style={{ padding: '9px 16px', backgroundColor: '#F1F5F9', color: '#475569', border: 'none', borderRadius: '8px', fontWeight: 600, cursor: 'pointer', fontSize: '0.875rem' }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submittingRoom}
                  style={{ padding: '9px 20px', backgroundColor: '#2563EB', color: '#FFFFFF', border: 'none', borderRadius: '8px', fontWeight: 600, cursor: 'pointer', fontSize: '0.875rem' }}
                >
                  {submittingRoom ? 'Adding...' : 'Add Room'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 8. Edit Room Modal */}
      {showEditRoomModal && (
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
          zIndex: 1010
        }}>
          <div style={{
            backgroundColor: '#FFFFFF',
            borderRadius: '16px',
            maxWidth: '460px',
            width: '100%',
            padding: '28px',
            boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1)'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '20px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Pencil size={18} style={{ color: '#2563EB' }} />
                <h3 style={{ fontSize: '1.25rem', fontWeight: 800, color: '#0F172A', margin: 0 }}>
                  Edit Room {editRoomForm.roomNumber}
                </h3>
              </div>
              <button onClick={() => setShowEditRoomModal(false)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#94A3B8' }}>
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleUpdateRoom} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.8125rem', fontWeight: 600, color: '#334155', marginBottom: '6px' }}>
                  Room Number *
                </label>
                <input
                  type="text"
                  required
                  value={editRoomForm.roomNumber}
                  onChange={(e) => setEditRoomForm({ ...editRoomForm, roomNumber: e.target.value })}
                  style={{ width: '100%', padding: '9px 12px', border: '1px solid #CBD5E1', borderRadius: '8px', fontSize: '0.875rem', outline: 'none' }}
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '6px' }}>
                    <label style={{ fontSize: '0.8125rem', fontWeight: 600, color: '#334155' }}>
                      Floor Number *
                    </label>
                    <span style={{ fontSize: '0.725rem', color: '#64748B' }}>
                      Max: Floor {propertyTotalFloors}
                    </span>
                  </div>
                  <select
                    required
                    value={editRoomForm.floorNumber}
                    onChange={(e) => setEditRoomForm({ ...editRoomForm, floorNumber: Number(e.target.value) })}
                    style={{ width: '100%', padding: '9px 12px', border: '1px solid #CBD5E1', borderRadius: '8px', fontSize: '0.875rem', outline: 'none', backgroundColor: '#FFFFFF' }}
                  >
                    {Array.from({ length: propertyTotalFloors }, (_, i) => i + 1).map(fl => (
                      <option key={fl} value={fl}>
                        Floor {fl} {fl === 1 ? '(Ground / 1st)' : ''}
                      </option>
                    ))}
                  </select>
                  <p style={{ fontSize: '0.7rem', color: '#64748B', margin: '4px 0 0 0' }}>
                    Bounded to {propertyTotalFloors} building floor(s)
                  </p>
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '0.8125rem', fontWeight: 600, color: '#334155', marginBottom: '6px' }}>
                    Base Rent / Bed (₹)
                  </label>
                  <input
                    type="number"
                    value={editRoomForm.baseRent}
                    onChange={(e) => setEditRoomForm({ ...editRoomForm, baseRent: Number(e.target.value) })}
                    style={{ width: '100%', padding: '9px 12px', border: '1px solid #CBD5E1', borderRadius: '8px', fontSize: '0.875rem', outline: 'none' }}
                  />
                </div>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.8125rem', fontWeight: 600, color: '#334155', marginBottom: '6px' }}>
                  Room Sharing Type
                </label>
                <select
                  value={editRoomForm.roomType}
                  onChange={(e) => setEditRoomForm({ ...editRoomForm, roomType: e.target.value })}
                  style={{ width: '100%', padding: '9px 12px', border: '1px solid #CBD5E1', borderRadius: '8px', fontSize: '0.875rem', outline: 'none', backgroundColor: '#FFFFFF' }}
                >
                  <option value="SINGLE">Single Room</option>
                  <option value="DOUBLE_SHARING">Double Sharing</option>
                  <option value="TRIPLE_SHARING">Triple Sharing</option>
                  <option value="FOUR_SHARING">Four Sharing</option>
                </select>
              </div>

              {/* Amenities checkboxes */}
              <div>
                <label style={{ display: 'block', fontSize: '0.8125rem', fontWeight: 600, color: '#334155', marginBottom: '6px' }}>
                  Room Amenities
                </label>
                <div style={{ display: 'flex', gap: '16px' }}>
                  <label style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.8125rem', color: '#475569', cursor: 'pointer' }}>
                    <input
                      type="checkbox"
                      checked={editRoomForm.hasAirConditioner}
                      onChange={(e) => setEditRoomForm({ ...editRoomForm, hasAirConditioner: e.target.checked })}
                    />
                    Air Conditioner
                  </label>
                  <label style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.8125rem', color: '#475569', cursor: 'pointer' }}>
                    <input
                      type="checkbox"
                      checked={editRoomForm.hasAttachedBathroom}
                      onChange={(e) => setEditRoomForm({ ...editRoomForm, hasAttachedBathroom: e.target.checked })}
                    />
                    Attached Bath
                  </label>
                  <label style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.8125rem', color: '#475569', cursor: 'pointer' }}>
                    <input
                      type="checkbox"
                      checked={editRoomForm.hasBalcony}
                      onChange={(e) => setEditRoomForm({ ...editRoomForm, hasBalcony: e.target.checked })}
                    />
                    Balcony
                  </label>
                </div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '10px' }}>
                <button
                  type="button"
                  onClick={() => setShowEditRoomModal(false)}
                  style={{ padding: '9px 16px', backgroundColor: '#F1F5F9', color: '#475569', border: 'none', borderRadius: '8px', fontWeight: 600, cursor: 'pointer', fontSize: '0.875rem' }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submittingEditRoom}
                  style={{ padding: '9px 20px', backgroundColor: '#2563EB', color: '#FFFFFF', border: 'none', borderRadius: '8px', fontWeight: 600, cursor: 'pointer', fontSize: '0.875rem' }}
                >
                  {submittingEditRoom ? 'Saving...' : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
