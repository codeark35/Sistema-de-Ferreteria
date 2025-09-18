import { useState, useEffect, useCallback } from 'react';

export interface NotificationData {
  id: string;
  type: 'success' | 'error' | 'warning' | 'info';
  title: string;
  message: string;
  autoClose?: boolean;
  duration?: number;
  action?: {
    label: string;
    callback: () => void;
  };
  timestamp: Date;
}

interface NotificationState {
  notifications: NotificationData[];
  unreadCount: number;
}

export const useAdvancedNotifications = () => {
  const [state, setState] = useState<NotificationState>({
    notifications: [],
    unreadCount: 0
  });

  // Función para agregar una notificación
  const addNotification = useCallback((notification: Omit<NotificationData, 'id' | 'timestamp'>) => {
    const newNotification: NotificationData = {
      ...notification,
      id: `notification-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      timestamp: new Date(),
      autoClose: notification.autoClose ?? true,
      duration: notification.duration ?? 5000
    };

    setState(prev => ({
      notifications: [newNotification, ...prev.notifications],
      unreadCount: prev.unreadCount + 1
    }));

    // Auto-cerrar notificación si está habilitado
    if (newNotification.autoClose) {
      setTimeout(() => {
        setState(prev => ({
          notifications: prev.notifications.filter(n => n.id !== newNotification.id),
          unreadCount: Math.max(0, prev.unreadCount - 1)
        }));
      }, newNotification.duration);
    }

    return newNotification.id;
  }, []);

  // Función para remover una notificación
  const removeNotification = useCallback((id: string) => {
    setState(prev => ({
      notifications: prev.notifications.filter(n => n.id !== id),
      unreadCount: Math.max(0, prev.unreadCount - 1)
    }));
  }, []);

  // Función para marcar todas como leídas
  const markAllAsRead = useCallback(() => {
    setState(prev => ({
      ...prev,
      unreadCount: 0
    }));
  }, []);

  // Función para limpiar todas las notificaciones
  const clearAll = useCallback(() => {
    setState({
      notifications: [],
      unreadCount: 0
    });
  }, []);

  // Funciones de conveniencia para diferentes tipos
  const showSuccess = useCallback((title: string, message: string, options?: Partial<NotificationData>) => {
    return addNotification({
      type: 'success',
      title,
      message,
      ...options
    });
  }, [addNotification]);

  const showError = useCallback((title: string, message: string, options?: Partial<NotificationData>) => {
    return addNotification({
      type: 'error',
      title,
      message,
      autoClose: false, // Los errores no se cierran automáticamente
      ...options
    });
  }, [addNotification]);

  const showWarning = useCallback((title: string, message: string, options?: Partial<NotificationData>) => {
    return addNotification({
      type: 'warning',
      title,
      message,
      duration: 7000, // Las advertencias duran más tiempo
      ...options
    });
  }, [addNotification]);

  const showInfo = useCallback((title: string, message: string, options?: Partial<NotificationData>) => {
    return addNotification({
      type: 'info',
      title,
      message,
      ...options
    });
  }, [addNotification]);

  // Notificaciones específicas de membresía
  const showLimitWarning = useCallback((limitType: string, current: number, max: number) => {
    const percentage = (current / max) * 100;
    let severity: 'warning' | 'error' = 'warning';
    let message = '';

    if (percentage >= 90) {
      severity = 'error';
      message = `Has alcanzado el ${percentage.toFixed(0)}% del límite de ${limitType.toLowerCase()}. Actualiza tu plan para continuar.`;
    } else if (percentage >= 80) {
      message = `Estás cerca del límite de ${limitType.toLowerCase()} (${current}/${max}). Considera actualizar tu plan.`;
    }

    if (message) {
      return addNotification({
        type: severity,
        title: `Límite de ${limitType}`,
        message,
        autoClose: false,
        action: {
          label: 'Actualizar Plan',
          callback: () => {
            // Aquí se abriría el modal de actualización
            console.log('Abrir modal de actualización');
          }
        }
      });
    }
  }, [addNotification]);

  const showPaymentSuccess = useCallback((planName: string, amount: number) => {
    return showSuccess(
      'Pago Procesado',
      `Tu suscripción a ${planName} ha sido activada exitosamente. Cargo: $${amount}`,
      {
        duration: 8000,
        action: {
          label: 'Ver Factura',
          callback: () => {
            console.log('Ver factura del pago');
          }
        }
      }
    );
  }, [showSuccess]);

  const showPaymentError = useCallback((error: string) => {
    return showError(
      'Error en el Pago',
      `No se pudo procesar tu pago: ${error}. Por favor, verifica tus datos e intenta nuevamente.`,
      {
        action: {
          label: 'Reintentar',
          callback: () => {
            console.log('Reintentar pago');
          }
        }
      }
    );
  }, [showError]);

  // Efecto para simular notificaciones periódicas del sistema
  useEffect(() => {
    const interval = setInterval(() => {
      // Simular notificaciones automáticas del sistema
      const systemNotifications = [
        {
          type: 'info' as const,
          title: 'Recordatorio',
          message: 'Tienes facturas pendientes por revisar.',
          autoClose: true
        },
        {
          type: 'success' as const,
          title: 'Backup Completado',
          message: 'El respaldo de datos se completó exitosamente.',
          autoClose: true
        }
      ];

      // Solo agregar notificación si hay menos de 5 en la lista
      if (state.notifications.length < 5 && Math.random() > 0.7) {
        const randomNotification = systemNotifications[Math.floor(Math.random() * systemNotifications.length)];
        addNotification(randomNotification);
      }
    }, 30000); // Cada 30 segundos

    return () => clearInterval(interval);
  }, [state.notifications.length, addNotification]);

  return {
    notifications: state.notifications,
    unreadCount: state.unreadCount,
    addNotification,
    removeNotification,
    markAllAsRead,
    clearAll,
    showSuccess,
    showError,
    showWarning,
    showInfo,
    showLimitWarning,
    showPaymentSuccess,
    showPaymentError
  };
};

export default useAdvancedNotifications;