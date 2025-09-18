import { useState } from 'react';

export type NotificationType = 'success' | 'warning' | 'error' | 'info';

export interface NotificationData {
  id: string;
  type: NotificationType;
  title: string;
  message: string;
  duration?: number;
  action?: {
    label: string;
    onClick: () => void;
  };
}

// Hook para manejar notificaciones
export const useNotifications = () => {
  const [notifications, setNotifications] = useState<NotificationData[]>([]);

  const addNotification = (notification: Omit<NotificationData, 'id'>) => {
    const id = Date.now().toString();
    const newNotification: NotificationData = {
      ...notification,
      id,
      duration: notification.duration || 5000
    };
    
    setNotifications(prev => [...prev, newNotification]);
    return id;
  };

  const removeNotification = (id: string) => {
    setNotifications(prev => prev.filter(n => n.id !== id));
  };

  const clearAll = () => {
    setNotifications([]);
  };

  // Métodos de conveniencia
  const notifySuccess = (title: string, message: string, action?: NotificationData['action']) => {
    return addNotification({ type: 'success', title, message, action });
  };

  const notifyWarning = (title: string, message: string, action?: NotificationData['action']) => {
    return addNotification({ type: 'warning', title, message, action });
  };

  const notifyError = (title: string, message: string, action?: NotificationData['action']) => {
    return addNotification({ type: 'error', title, message, action });
  };

  const notifyInfo = (title: string, message: string, action?: NotificationData['action']) => {
    return addNotification({ type: 'info', title, message, action });
  };

  return {
    notifications,
    addNotification,
    removeNotification,
    clearAll,
    notifySuccess,
    notifyWarning,
    notifyError,
    notifyInfo
  };
};