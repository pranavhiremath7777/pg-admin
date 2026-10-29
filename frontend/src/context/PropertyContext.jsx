import React, { createContext, useContext, useState, useEffect } from 'react';
import apiClient from '../api/client';
import { useAuth } from './AuthContext';

const PropertyContext = createContext();

export const PropertyProvider = ({ children }) => {
  const { isAuthenticated } = useAuth();
  const [properties, setProperties] = useState([]);
  const [selectedProperty, setSelectedProperty] = useState(null);
  const [loading, setLoading] = useState(false);

  const fetchProperties = async () => {
    if (!isAuthenticated) return;
    setLoading(true);
    try {
      const res = await apiClient.get('/properties');
      if (res.success && res.data) {
        setProperties(res.data);
        
        // Only restore if user explicitly selected a property previously
        const savedPropId = localStorage.getItem('stayhub_selected_property_id');
        if (savedPropId) {
          const found = res.data.find(p => p.id === savedPropId);
          if (found) {
            setSelectedProperty(found);
          }
        }
      }
    } catch (err) {
      console.error('Failed to fetch properties:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!isAuthenticated) {
      setSelectedProperty(null);
      setProperties([]);
    } else {
      fetchProperties();
    }
  }, [isAuthenticated]);

  const selectProperty = (property) => {
    setSelectedProperty(property);
    if (property) {
      localStorage.setItem('stayhub_selected_property_id', property.id);
    } else {
      localStorage.removeItem('stayhub_selected_property_id');
    }
  };

  const clearSelectedProperty = () => {
    setSelectedProperty(null);
    localStorage.removeItem('stayhub_selected_property_id');
  };

  const createProperty = async (data) => {
    try {
      const res = await apiClient.post('/properties', data);
      if (res.success) {
        await fetchProperties();
        return { success: true, data: res.data };
      }
      return { success: false, message: res.message || 'Failed to create branch' };
    } catch (err) {
      const msg = err?.message || (typeof err === 'string' ? err : 'Failed to create branch. Please ensure you are logged in.');
      return { success: false, message: msg };
    }
  };

  const updateProperty = async (propertyId, data) => {
    try {
      const res = await apiClient.put(`/properties/${propertyId}`, data);
      if (res.success && res.data) {
        setSelectedProperty(res.data);
        await fetchProperties();
        return { success: true, data: res.data };
      }
      return { success: false, message: res.message || 'Failed to update property settings' };
    } catch (err) {
      const msg = err?.message || (typeof err === 'string' ? err : 'Failed to update settings.');
      return { success: false, message: msg };
    }
  };

  return (
    <PropertyContext.Provider value={{
      properties,
      selectedProperty,
      selectProperty,
      clearSelectedProperty,
      fetchProperties,
      createProperty,
      updateProperty,
      loading
    }}>
      {children}
    </PropertyContext.Provider>
  );
};

export const useProperty = () => useContext(PropertyContext);
