import React, { useState, useEffect } from 'react';
import apiService from '../services/api';
import type { Entity } from '../types/api';
import { useAuth } from '../contexts/AuthContext';

interface EntitySelectorProps {
  currentEntityId?: string;
  onEntityChange?: (entityId: string) => void;
  className?: string;
}

export const EntitySelector: React.FC<EntitySelectorProps> = ({
  currentEntityId,
  onEntityChange,
  className = ''
}) => {
  const [entities, setEntities] = useState<Entity[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { user } = useAuth();

  useEffect(() => {
    // Solo cargar entidades si el usuario es admin
    if (user?.role === 'admin') {
      loadEntities();
    }
  }, [user]);

  // Solo mostrar selector si el usuario es admin
  if (user?.role !== 'admin') {
    return null;
  }

  const loadEntities = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await apiService.getEntities({ page: 1, limit: 100 }); // Cargar todas las entidades
      setEntities(response.items);
    } catch (error) {
      console.error('Error loading entities:', error);
      setError('Error al cargar las entidades');
    } finally {
      setLoading(false);
    }
  };

  const handleEntityChange = (entityId: string) => {
    if (onEntityChange) {
      onEntityChange(entityId);
    }
  };

  if (loading) {
    return (
      <div className={`entity-selector ${className}`}>
        <span className="text-sm text-gray-500">Cargando entidades...</span>
      </div>
    );
  }

  if (error) {
    return (
      <div className={`entity-selector ${className}`}>
        <span className="text-sm text-red-500">{error}</span>
      </div>
    );
  }

  return (
    <div className={`entity-selector ${className}`}>
      <label htmlFor="entity-select" className="text-sm font-medium text-gray-700 mr-2">
        Entidad:
      </label>
      <select
        id="entity-select"
        value={currentEntityId || ''}
        onChange={(e) => handleEntityChange(e.target.value)}
        className="border border-gray-300 rounded-md px-3 py-1 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
      >
        <option value="">Seleccionar entidad</option>
        {entities.map((entity) => (
          <option key={entity.id} value={entity.id}>
            {entity.businessName && entity.businessName !== entity.name 
              ? `${entity.businessName} - ${entity.name}` 
              : entity.name}
          </option>
        ))}
      </select>
    </div>
  );
};
