import { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../contexts/AuthContext';
import apiService from '../services/api-admin';
import useMembershipStatus from './useMembershipStatus';
import { toast } from 'react-hot-toast';

interface MembershipLimits {
  products: {
    current: number;
    limit: number | null;
    percentage: number;
    canCreate: boolean;
    nearLimit: boolean;
    atLimit: boolean;
  };
  users: {
    current: number;
    limit: number | null;
    percentage: number;
    canCreate: boolean;
    nearLimit: boolean;
    atLimit: boolean;
  };
}

interface LimitCheckResult {
  allowed: boolean;
  message?: string;
  showUpgrade?: boolean;
}

export const useMembershipLimits = () => {
  const authContext = useContext(AuthContext);
  const { currentMembership } = useMembershipStatus();
  const [limits, setLimits] = useState<MembershipLimits>({
    products: {
      current: 0,
      limit: null,
      percentage: 0,
      canCreate: true,
      nearLimit: false,
      atLimit: false
    },
    users: {
      current: 0,
      limit: null,
      percentage: 0,
      canCreate: true,
      nearLimit: false,
      atLimit: false
    }
  });
  const [isLoading, setIsLoading] = useState(true);

  // Obtener límites basados en la membresía del usuario
  const getMembershipLimits = () => {
    // Si tenemos información real de membresía, usarla
    if (currentMembership) {
      return { 
        products: currentMembership.productLimit, 
        users: currentMembership.userLimit || null 
      };
    }

    // Fallback basado en el rol si no hay membresía
    const userRole = authContext?.user?.role;
    
    switch (userRole) {
      case 'admin':
        return { products: null, users: null }; // Ilimitado para admins
      case 'manager':
        return { products: 100, users: 10 }; // Límites generosos para managers
      case 'employee':
        return { products: 5, users: 1 };
      default:
        return { products: 10, users: 2 };
    }
  };

  const calculateLimitStatus = (current: number, limit: number | null) => {
    if (limit === null) {
      return {
        percentage: 0,
        canCreate: true,
        nearLimit: false,
        atLimit: false
      };
    }

    const percentage = (current / limit) * 100;
    const nearLimit = percentage >= 80;
    const atLimit = current >= limit;

    return {
      percentage,
      canCreate: !atLimit,
      nearLimit: nearLimit && !atLimit,
      atLimit
    };
  };

  const loadCurrentCounts = async () => {
    try {
      setIsLoading(true);
      
      const userRole = authContext?.user?.role;
      let productCount = 0;
      let userCount = 0;
      
      if (userRole === 'admin') {
        // Admins pueden ver ambos conteos
        const [productsResponse, usersResponse] = await Promise.all([
          apiService.getProducts({ page: 1, limit: 1 }),
          apiService.getUsers({ page: 1, limit: 1 })
        ]);
        
        productCount = productsResponse.meta?.total || 0;
        userCount = usersResponse.meta?.totalItems || 0;
      } else if (userRole === 'manager' || userRole === 'employee') {
        // Managers y empleados solo pueden ver productos
        const productsResponse = await apiService.getProducts({ page: 1, limit: 1 });
        productCount = productsResponse.meta?.total || 0;
        userCount = 0; // No tienen acceso a datos de usuarios
      }
      
      const membershipLimits = getMembershipLimits();
      
      const productStatus = calculateLimitStatus(productCount, membershipLimits.products);
      const userStatus = calculateLimitStatus(userCount, membershipLimits.users);

      setLimits({
        products: {
          current: productCount,
          limit: membershipLimits.products,
          ...productStatus
        },
        users: {
          current: userCount,
          limit: membershipLimits.users,
          ...userStatus
        }
      });

    } catch (error) {
      console.error('Error loading membership limits:', error);
      
      // Solo mostrar toast de error para usuarios que no sean admin o manager
      const userRole = authContext?.user?.role;
      if (userRole !== 'admin' && userRole !== 'manager') {
        toast.error('Error al cargar límites de membresía');
      }
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (authContext?.user) {
      loadCurrentCounts();
    }
  }, [authContext?.user, currentMembership]); // eslint-disable-line react-hooks/exhaustive-deps

  const checkLimit = (type: 'products' | 'users'): LimitCheckResult => {
    const limitData = limits[type];
    
    if (limitData.limit === null) {
      return { allowed: true };
    }

    if (limitData.atLimit) {
      return {
        allowed: false,
        message: `Has alcanzado el límite de ${limitData.limit} ${type}`,
        showUpgrade: true
      };
    }

    if (limitData.nearLimit) {
      const remaining = limitData.limit - limitData.current;
      toast(`⚠️ Te quedan ${remaining} ${type} disponibles. ¡Considera actualizar tu plan!`, {
        icon: '⚠️',
        duration: 4000,
      });
    }

    return { allowed: true };
  };

  const refreshLimits = () => {
    loadCurrentCounts();
  };

  const getMembershipType = () => {
    // Si tenemos información real de membresía, usarla
    if (currentMembership) {
      return currentMembership.name;
    }

    // Fallback basado en el rol si no hay membresía
    const userRole = authContext?.user?.role;
    
    switch (userRole) {
      case 'admin':
        return 'Empresarial';
      case 'manager':
        return 'Básico';
      case 'employee':
        return 'Demo';
      default:
        return 'Demo';
    }
  };

  return {
    limits,
    isLoading,
    checkLimit,
    refreshLimits,
    getMembershipType
  };
};

export default useMembershipLimits;