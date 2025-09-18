import React, { useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import apiService from '../services/api';

const DebugUser: React.FC = () => {
  const { user } = useAuth();

  useEffect(() => {
    const testProfile = async () => {
      try {
        const profile = await apiService.getProfile();
        console.log('Perfil desde API:', profile);
        console.log('Usuario desde contexto:', user);
      } catch (error) {
        console.error('Error obteniendo perfil:', error);
      }
    };

    if (user) {
      testProfile();
    }
  }, [user]);

  return (
    <div style={{ position: 'fixed', top: '10px', right: '10px', background: 'white', padding: '10px', border: '1px solid black', zIndex: 9999 }}>
      <h5>Debug Info</h5>
      <p><strong>Usuario tiene entidad:</strong> {user?.entity ? 'SÍ' : 'NO'}</p>
      <p><strong>Nombre entidad:</strong> {user?.entity?.name || 'N/A'}</p>
      <p><strong>Usuario ID:</strong> {user?.id || 'N/A'}</p>
      <pre style={{ fontSize: '10px', maxWidth: '300px', overflow: 'auto' }}>
        {JSON.stringify(user, null, 2)}
      </pre>
    </div>
  );
};

export default DebugUser;
