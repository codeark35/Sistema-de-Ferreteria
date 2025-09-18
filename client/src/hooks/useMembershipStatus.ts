import { useContext, useMemo } from 'react';
import { AuthContext } from '../contexts/AuthContext';

interface MembershipStatus {
  isDemo: boolean;
  isExpiringSoon: boolean;
  shouldShowPromotion: boolean;
  daysRemaining: number | null;
  currentMembership: {
    name: string;
    expiresAt: string;
    productLimit: number | null;
  } | null;
}

export const useMembershipStatus = (): MembershipStatus => {
  const authContext = useContext(AuthContext);
  const user = authContext?.user;

  return useMemo(() => {
    // Por ahora simulamos datos de membresía basados en el usuario
    // En el futuro esto vendrá de la API
    const currentMembership = user ? {
      name: user.role === 'admin' ? 'Empresarial' : 'Demo',
      expiresAt: user.role === 'admin' 
        ? new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString() // Admin: 30 días
        : new Date(Date.now() + 2 * 24 * 60 * 60 * 1000).toISOString(), // Demo: 2 días
      productLimit: user.role === 'admin' ? null : 10
    } : null;

    const isDemo = currentMembership?.name === 'Demo';
    
    const daysRemaining = currentMembership?.expiresAt 
      ? Math.ceil((new Date(currentMembership.expiresAt).getTime() - Date.now()) / (1000 * 60 * 60 * 24))
      : null;
    
    const isExpiringSoon = daysRemaining !== null && daysRemaining <= 3 && daysRemaining > 0;
    
    const shouldShowPromotion = isDemo || isExpiringSoon;

    return {
      isDemo,
      isExpiringSoon,
      shouldShowPromotion,
      daysRemaining,
      currentMembership
    };
  }, [user]);
};

export default useMembershipStatus;