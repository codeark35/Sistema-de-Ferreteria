import React, { useState, useEffect } from 'react';
import type { User } from '../types/api';
import { AuthContext, type AuthContextType } from '../contexts/AuthContext';
import apiService from '../services/api';

interface AuthProviderProps {
  children: React.ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const initAuth = async () => {
      const token = localStorage.getItem('authToken');

      if (token) {
        try {
          // Obtener el perfil completo del usuario desde el servidor
          const userData = await apiService.getProfile();
          setUser(userData);
          // Actualizar el localStorage con los datos completos
          localStorage.setItem('user', JSON.stringify(userData));
        } catch {
          localStorage.removeItem('authToken');
          localStorage.removeItem('user');
          setUser(null);
        }
      }
      setIsLoading(false);
    };

    initAuth();
  }, []);

  const login = async (email: string, password: string) => {
    const response = await apiService.login(email, password);
    const { access_token } = response;

    localStorage.setItem('authToken', access_token);
    
    // Obtener el perfil completo después del login
    const userData = await apiService.getProfile();
    localStorage.setItem('user', JSON.stringify(userData));
    setUser(userData);
  };

  const logout = () => {
    localStorage.removeItem('authToken');
    localStorage.removeItem('user');
    setUser(null);
  };

  const value: AuthContextType = {
    user,
    isAuthenticated: !!user,
    isLoading,
    login,
    logout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
