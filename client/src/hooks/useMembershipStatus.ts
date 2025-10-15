import { useContext, useState, useEffect } from 'react';
import { AuthContext } from '../contexts/AuthContext';
import apiService from '../services/api';
import type { UserMembership } from '../types/membership';

interface MembershipStatus {
  isDemo: boolean;
  isExpiringSoon: boolean;
  shouldShowPromotion: boolean;
  daysRemaining: number | null;
  currentMembership: UserMembership | null;
  isLoading: boolean;
}

export const useMembershipStatus = (): MembershipStatus => {
  const authContext = useContext(AuthContext);
  const user = authContext?.user;
  const [currentMembership, setCurrentMembership] = useState<UserMembership | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const loadMembershipStatus = async () => {
      if (!user) {
        setCurrentMembership(null);
        setIsLoading(false);
        return;
      }

      try {
        // Intentar obtener membresía real de la API
        const response = await apiService.getCurrentMembership();
        
        if (response) {
          setCurrentMembership({
            name: response.name,
            expiresAt: response.expiresAt || null,
            productLimit: response.productLimit,
            userLimit: response.userLimit,
            status: response.status,
            daysRemaining: response.daysRemaining || 0
          });
        } else {
          // Fallback a datos simulados si no hay membresía en la BD
          const fallbackMembership = {
            name: user.role === 'admin' ? 'Empresarial' : 
                  user.role === 'manager' ? 'Básico' : 'Demo',
            expiresAt: user.role === 'admin' || user.role === 'manager'
              ? new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString()
              : new Date(Date.now() + 2 * 24 * 60 * 60 * 1000).toISOString(),
            productLimit: user.role === 'admin' || user.role === 'manager' ? null : 10,
            userLimit: user.role === 'admin' ? null : 
                      user.role === 'manager' ? 5 : 1,
            status: 'ACTIVE' as const,
            daysRemaining: user.role === 'admin' || user.role === 'manager' ? 30 : 2
          };
          
          setCurrentMembership(fallbackMembership);
        }
      } catch (error) {
        console.warn('Error loading membership status, using fallback:', error);
        
        // Fallback en caso de error
        const fallbackMembership = {
          name: user.role === 'admin' ? 'Empresarial' : 
                user.role === 'manager' ? 'Básico' : 'Demo',
          expiresAt: user.role === 'admin' || user.role === 'manager'
            ? new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString()
            : new Date(Date.now() + 2 * 24 * 60 * 60 * 1000).toISOString(),
          productLimit: user.role === 'admin' || user.role === 'manager' ? null : 10,
          userLimit: user.role === 'admin' ? null : 
                    user.role === 'manager' ? 5 : 1,
          status: 'ACTIVE' as const,
          daysRemaining: user.role === 'admin' || user.role === 'manager' ? 30 : 2
        };
        
        setCurrentMembership(fallbackMembership);
      } finally {
        setIsLoading(false);
      }
    };

    loadMembershipStatus();
  }, [user]);

  const daysRemaining = currentMembership?.daysRemaining || null;
  const isDemo = currentMembership?.name === 'Demo';
  const isExpiringSoon = daysRemaining !== null && daysRemaining <= 3 && daysRemaining > 0;
  const shouldShowPromotion = isDemo || isExpiringSoon;

  return {
    isDemo,
    isExpiringSoon,
    shouldShowPromotion,
    daysRemaining,
    currentMembership,
    isLoading
  };
};

export default useMembershipStatus;