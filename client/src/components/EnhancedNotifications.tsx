import React, { useState, useEffect } from 'react';
import { Toast, ToastContainer } from 'react-bootstrap';
import { CheckCircle, AlertTriangle, XCircle, Info, Bell } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import type { NotificationData, NotificationType } from '../hooks/useNotifications';

interface EnhancedNotificationsProps {
  notifications: NotificationData[];
  onRemove: (id: string) => void;
}

const getNotificationIcon = (type: NotificationType) => {
  switch (type) {
    case 'success':
      return <CheckCircle size={20} className="text-success" />;
    case 'warning':
      return <AlertTriangle size={20} className="text-warning" />;
    case 'error':
      return <XCircle size={20} className="text-danger" />;
    case 'info':
    default:
      return <Info size={20} className="text-info" />;
  }
};

const getNotificationVariant = (type: NotificationType) => {
  switch (type) {
    case 'success':
      return 'success';
    case 'warning':
      return 'warning';
    case 'error':
      return 'danger';
    case 'info':
    default:
      return 'info';
  }
};

export const EnhancedNotifications: React.FC<EnhancedNotificationsProps> = ({
  notifications,
  onRemove
}) => {
  const [visibleNotifications, setVisibleNotifications] = useState<NotificationData[]>([]);

  useEffect(() => {
    setVisibleNotifications(notifications);

    // Auto-remove notifications after their duration
    notifications.forEach(notification => {
      if (notification.duration && notification.duration > 0) {
        setTimeout(() => {
          onRemove(notification.id);
        }, notification.duration);
      }
    });
  }, [notifications, onRemove]);

  return (
    <ToastContainer position="top-end" className="p-3">
      <AnimatePresence>
        {visibleNotifications.map((notification) => (
          <motion.div
            key={notification.id}
            initial={{ opacity: 0, x: 300, scale: 0.3 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={{ opacity: 0, x: 300, scale: 0.3 }}
            transition={{ duration: 0.4, ease: "easeOut" }}
            className="mb-2"
          >
            <Toast
              onClose={() => onRemove(notification.id)}
              className={`notification-slide border-0 shadow-lg status-${getNotificationVariant(notification.type)}`}
            >
              <Toast.Header className="border-0">
                <div className="d-flex align-items-center">
                  {getNotificationIcon(notification.type)}
                  <strong className="ms-2 me-auto">{notification.title}</strong>
                  <small className="text-muted">
                    <Bell size={12} />
                  </small>
                </div>
              </Toast.Header>
              <Toast.Body>
                <p className="mb-2">{notification.message}</p>
                {notification.action && (
                  <div className="d-flex justify-content-end">
                    <button
                      className="btn btn-sm btn-outline-primary btn-animated"
                      onClick={() => {
                        notification.action?.onClick();
                        onRemove(notification.id);
                      }}
                    >
                      {notification.action.label}
                    </button>
                  </div>
                )}
              </Toast.Body>
            </Toast>
          </motion.div>
        ))}
      </AnimatePresence>
    </ToastContainer>
  );
};

export default EnhancedNotifications;