import { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../contexts/AuthContext';
import apiService from '../services/api-admin';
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
    const userRole = authContext?.user?.role;
    
    switch (userRole) {
      case 'admin':
        return { products: null, users: null }; // Ilimitado para admins
      case 'manager':
        // Simulamos que los managers tienen Demo por defecto
        return { products: 10, users: 2 };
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
      
      // Obtener conteos actuales de la API
      const [productsResponse, usersResponse] = await Promise.all([
        apiService.getProducts({ page: 1, limit: 1 }),
        apiService.getUsers({ page: 1, limit: 1 })
      ]);

      const productCount = productsResponse.meta?.total || 0;
      const userCount = usersResponse.meta?.totalItems || 0;
      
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
      toast.error('Error al cargar límites de membresía');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (authContext?.user) {
      loadCurrentCounts();
    }
  }, [authContext?.user]); // eslint-disable-line react-hooks/exhaustive-deps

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

  return {
    limits,
    isLoading,
    checkLimit,
    refreshLimits,
    getMembershipType: () => authContext?.user?.role || 'Demo'
  };
};

export default useMembershipLimits;