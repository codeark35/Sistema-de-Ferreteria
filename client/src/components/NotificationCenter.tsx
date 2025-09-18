import React, { useState } from 'react';
import { 
  Badge, 
  Button, 
  Dropdown, 
  ListGroup, 
  OverlayTrigger, 
  Tooltip,
  Modal
} from 'react-bootstrap';
import { 
  Bell, 
  BellOff, 
  Check, 
  CheckCircle, 
  AlertTriangle, 
  Info, 
  XCircle,
  MoreVertical,
  Trash2,
  Eye,
  Clock
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAdvancedNotifications } from '../hooks/useAdvancedNotifications';
import type { NotificationData } from '../hooks/useAdvancedNotifications';

interface NotificationCenterProps {
  className?: string;
}

export const NotificationCenter: React.FC<NotificationCenterProps> = ({ className = '' }) => {
  const {
    notifications,
    unreadCount,
    removeNotification,
    markAllAsRead,
    clearAll
  } = useAdvancedNotifications();
  
  const [showDropdown, setShowDropdown] = useState(false);
  const [showModal, setShowModal] = useState(false);

  const getNotificationIcon = (type: NotificationData['type'], size = 18) => {
    const iconProps = { size, className: 'flex-shrink-0' };
    
    switch (type) {
      case 'success':
        return <CheckCircle {...iconProps} className={`${iconProps.className} text-success`} />;
      case 'error':
        return <XCircle {...iconProps} className={`${iconProps.className} text-danger`} />;
      case 'warning':
        return <AlertTriangle {...iconProps} className={`${iconProps.className} text-warning`} />;
      case 'info':
        return <Info {...iconProps} className={`${iconProps.className} text-info`} />;
      default:
        return <Bell {...iconProps} className={`${iconProps.className} text-primary`} />;
    }
  };

  const formatTimestamp = (timestamp: Date) => {
    const now = new Date();
    const diff = now.getTime() - timestamp.getTime();
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(minutes / 60);
    const days = Math.floor(hours / 24);

    if (minutes < 1) return 'Ahora mismo';
    if (minutes < 60) return `Hace ${minutes}m`;
    if (hours < 24) return `Hace ${hours}h`;
    return `Hace ${days}d`;
  };

  const NotificationItem: React.FC<{ notification: NotificationData }> = ({ notification }) => (
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 20 }}
      transition={{ duration: 0.3 }}
    >
      <ListGroup.Item className="border-0 border-bottom p-3">
        <div className="d-flex align-items-start">
          <div className="me-3 mt-1">
            {getNotificationIcon(notification.type)}
          </div>
          
          <div className="flex-grow-1 min-w-0">
            <div className="d-flex justify-content-between align-items-start mb-1">
              <h6 className="mb-0 fw-semibold text-truncate">
                {notification.title}
              </h6>
              <div className="d-flex align-items-center ms-2">
                <small className="text-muted me-2 d-flex align-items-center">
                  <Clock size={12} className="me-1" />
                  {formatTimestamp(notification.timestamp)}
                </small>
                <Dropdown drop="start">
                  <Dropdown.Toggle
                    as="button"
                    className="btn btn-link btn-sm p-0 border-0 text-muted"
                    style={{ boxShadow: 'none' }}
                  >
                    <MoreVertical size={14} />
                  </Dropdown.Toggle>
                  <Dropdown.Menu>
                    <Dropdown.Item
                      onClick={() => removeNotification(notification.id)}
                      className="d-flex align-items-center"
                    >
                      <Trash2 size={14} className="me-2" />
                      Eliminar
                    </Dropdown.Item>
                  </Dropdown.Menu>
                </Dropdown>
              </div>
            </div>
            
            <p className="mb-2 text-muted small">{notification.message}</p>
            
            {notification.action && (
              <Button
                size="sm"
                variant="outline-primary"
                onClick={notification.action.callback}
                className="btn-animated"
              >
                {notification.action.label}
              </Button>
            )}
          </div>
        </div>
      </ListGroup.Item>
    </motion.div>
  );

  return (
    <>
      <div className={className}>
        <Dropdown 
          show={showDropdown}
          onToggle={setShowDropdown}
          drop="down"
          align="end"
        >
          <OverlayTrigger
            placement="bottom"
            overlay={<Tooltip>Notificaciones</Tooltip>}
          >
            <Dropdown.Toggle
              as="button"
              className="btn btn-outline-secondary position-relative border-0 bg-transparent"
              style={{ boxShadow: 'none' }}
            >
              {unreadCount > 0 ? (
                <Bell size={20} className="text-primary" />
              ) : (
                <BellOff size={20} className="text-muted" />
              )}
              
              {unreadCount > 0 && (
                <Badge
                  bg="danger"
                  pill
                  className="position-absolute top-0 start-100 translate-middle"
                  style={{ fontSize: '0.65em' }}
                >
                  {unreadCount > 99 ? '99+' : unreadCount}
                </Badge>
              )}
            </Dropdown.Toggle>
          </OverlayTrigger>

          <Dropdown.Menu className="shadow-lg border-0" style={{ width: '380px', maxHeight: '500px' }}>
            <div className="p-3 border-bottom bg-light">
              <div className="d-flex justify-content-between align-items-center">
                <h6 className="mb-0 fw-bold">
                  Notificaciones
                  {unreadCount > 0 && (
                    <Badge bg="primary" pill className="ms-2">
                      {unreadCount}
                    </Badge>
                  )}
                </h6>
                <div className="d-flex gap-1">
                  {unreadCount > 0 && (
                    <Button
                      size="sm"
                      variant="link"
                      onClick={markAllAsRead}
                      className="p-1 text-decoration-none"
                    >
                      <Check size={16} />
                    </Button>
                  )}
                  <Button
                    size="sm"
                    variant="link"
                    onClick={() => setShowModal(true)}
                    className="p-1 text-decoration-none"
                  >
                    <Eye size={16} />
                  </Button>
                </div>
              </div>
            </div>

            <div style={{ maxHeight: '400px', overflowY: 'auto' }}>
              {notifications.length === 0 ? (
                <div className="text-center py-5 text-muted">
                  <BellOff size={48} className="mb-3 opacity-50" />
                  <p className="mb-0">No hay notificaciones</p>
                  <small>Te notificaremos cuando haya novedades</small>
                </div>
              ) : (
                <ListGroup variant="flush">
                  <AnimatePresence>
                    {notifications.slice(0, 5).map((notification) => (
                      <NotificationItem 
                        key={notification.id}
                        notification={notification}
                      />
                    ))}
                  </AnimatePresence>
                </ListGroup>
              )}
            </div>

            {notifications.length > 5 && (
              <div className="border-top p-3 text-center">
                <Button
                  variant="link"
                  size="sm"
                  onClick={() => setShowModal(true)}
                  className="text-decoration-none"
                >
                  Ver todas las notificaciones ({notifications.length})
                </Button>
              </div>
            )}
          </Dropdown.Menu>
        </Dropdown>
      </div>

      {/* Modal de todas las notificaciones */}
      <Modal 
        show={showModal} 
        onHide={() => setShowModal(false)}
        size="lg"
        centered
      >
        <Modal.Header closeButton className="border-0 pb-0">
          <Modal.Title className="d-flex align-items-center">
            <Bell size={24} className="me-2 text-primary" />
            Todas las Notificaciones
            {unreadCount > 0 && (
              <Badge bg="primary" pill className="ms-2">
                {unreadCount}
              </Badge>
            )}
          </Modal.Title>
        </Modal.Header>
        
        <Modal.Body className="p-0">
          <div className="border-bottom p-3 bg-light">
            <div className="d-flex justify-content-between align-items-center">
              <small className="text-muted">
                {notifications.length} notificaciones en total
              </small>
              <div className="d-flex gap-2">
                {unreadCount > 0 && (
                  <Button
                    size="sm"
                    variant="outline-primary"
                    onClick={markAllAsRead}
                  >
                    <Check size={16} className="me-1" />
                    Marcar todas como leídas
                  </Button>
                )}
                <Button
                  size="sm"
                  variant="outline-danger"
                  onClick={clearAll}
                >
                  <Trash2 size={16} className="me-1" />
                  Limpiar todo
                </Button>
              </div>
            </div>
          </div>

          <div style={{ maxHeight: '400px', overflowY: 'auto' }}>
            {notifications.length === 0 ? (
              <div className="text-center py-5 text-muted">
                <BellOff size={48} className="mb-3 opacity-50" />
                <p className="mb-0">No hay notificaciones</p>
              </div>
            ) : (
              <ListGroup variant="flush">
                <AnimatePresence>
                  {notifications.map((notification) => (
                    <NotificationItem 
                      key={notification.id}
                      notification={notification}
                    />
                  ))}
                </AnimatePresence>
              </ListGroup>
            )}
          </div>
        </Modal.Body>
      </Modal>
    </>
  );
};

export default NotificationCenter;