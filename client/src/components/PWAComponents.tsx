import React, { useState } from 'react';
import { usePWA, usePushNotifications } from '../hooks/usePWA';
import './PWAComponents.css';

interface PWAInstallBannerProps {
  showOnLoad?: boolean;
  position?: 'top' | 'bottom';
  theme?: 'light' | 'dark';
  customMessage?: string;
}

/**
 * Banner para instalar la PWA
 */
export const PWAInstallBanner: React.FC<PWAInstallBannerProps> = ({
  showOnLoad = true,
  position = 'bottom',
  theme = 'light',
  customMessage
}) => {
  const { 
    isInstallable, 
    showInstallPrompt, 
    installPWA, 
    dismissInstallPrompt 
  } = usePWA();
  
  const [isVisible, setIsVisible] = useState(showOnLoad);
  const [isInstalling, setIsInstalling] = useState(false);

  const handleInstall = async () => {
    setIsInstalling(true);
    
    try {
      const success = await installPWA();
      if (success) {
        setIsVisible(false);
      }
    } catch (error) {
      console.error('Error durante la instalación:', error);
    } finally {
      setIsInstalling(false);
    }
  };

  const handleDismiss = () => {
    setIsVisible(false);
    dismissInstallPrompt();
    
    // No mostrar de nuevo en esta sesión
    sessionStorage.setItem('pwa-install-dismissed', 'true');
  };

  // No mostrar si no es instalable o ya se descartó
  if (!isInstallable || !showInstallPrompt || !isVisible) {
    return null;
  }

  // No mostrar si ya se descartó en esta sesión
  if (sessionStorage.getItem('pwa-install-dismissed')) {
    return null;
  }

  const message = customMessage || 
    '¡Instala nuestra app para una mejor experiencia!';

  return (
    <div className={`pwa-install-banner pwa-install-banner--${position} pwa-install-banner--${theme}`}>
      <div className="pwa-install-banner__content">
        <div className="pwa-install-banner__icon">
          📱
        </div>
        
        <div className="pwa-install-banner__text">
          <h4>Sistema Ferretería</h4>
          <p>{message}</p>
        </div>
        
        <div className="pwa-install-banner__actions">
          <button 
            onClick={handleInstall}
            disabled={isInstalling}
            className="pwa-install-banner__button pwa-install-banner__button--primary"
            aria-label="Instalar aplicación"
          >
            {isInstalling ? (
              <>
                <span className="pwa-install-banner__spinner"></span>
                Instalando...
              </>
            ) : (
              'Instalar'
            )}
          </button>
          
          <button 
            onClick={handleDismiss}
            className="pwa-install-banner__button pwa-install-banner__button--secondary"
            aria-label="Cerrar banner de instalación"
          >
            ✕
          </button>
        </div>
      </div>
    </div>
  );
};

/**
 * Componente de estado de la PWA
 */
export const PWAStatus: React.FC = () => {
  const { 
    isInstalled, 
    serviceWorker, 
    updateServiceWorker,
    getCacheStatus,
    clearCache 
  } = usePWA();
  
  const [cacheStatus, setCacheStatus] = useState<Record<string, number>>({});
  const [isLoadingCache, setIsLoadingCache] = useState(false);

  const handleUpdate = async () => {
    try {
      await updateServiceWorker();
    } catch (error) {
      console.error('Error actualizando:', error);
    }
  };

  const handleGetCacheStatus = async () => {
    setIsLoadingCache(true);
    try {
      const status = await getCacheStatus();
      setCacheStatus(status);
    } catch (error) {
      console.error('Error obteniendo cache:', error);
    } finally {
      setIsLoadingCache(false);
    }
  };

  const handleClearCache = async (cacheName?: string) => {
    try {
      await clearCache(cacheName);
      await handleGetCacheStatus(); // Refresh status
    } catch (error) {
      console.error('Error limpiando cache:', error);
    }
  };

  return (
    <div className="pwa-status">
      <div className="pwa-status__section">
        <h3>Estado de la Aplicación</h3>
        
        <div className="pwa-status__items">
          <div className="pwa-status__item">
            <span className="pwa-status__label">Instalada:</span>
            <span className={`pwa-status__value pwa-status__value--${isInstalled ? 'success' : 'warning'}`}>
              {isInstalled ? '✓ Sí' : '✗ No'}
            </span>
          </div>
          
          <div className="pwa-status__item">
            <span className="pwa-status__label">Service Worker:</span>
            <span className={`pwa-status__value pwa-status__value--${serviceWorker.isRegistered ? 'success' : 'error'}`}>
              {serviceWorker.isRegistered ? '✓ Activo' : '✗ Inactivo'}
            </span>
          </div>
          
          <div className="pwa-status__item">
            <span className="pwa-status__label">Conexión:</span>
            <span className={`pwa-status__value pwa-status__value--${serviceWorker.isOffline ? 'error' : 'success'}`}>
              {serviceWorker.isOffline ? '✗ Offline' : '✓ Online'}
            </span>
          </div>
          
          {serviceWorker.isUpdateAvailable && (
            <div className="pwa-status__item">
              <span className="pwa-status__label">Actualización:</span>
              <button 
                onClick={handleUpdate}
                className="pwa-status__button pwa-status__button--update"
              >
                Actualizar disponible
              </button>
            </div>
          )}
        </div>
      </div>

      <div className="pwa-status__section">
        <h3>Gestión de Cache</h3>
        
        <div className="pwa-status__actions">
          <button 
            onClick={handleGetCacheStatus}
            disabled={isLoadingCache}
            className="pwa-status__button"
          >
            {isLoadingCache ? 'Cargando...' : 'Ver Cache'}
          </button>
          
          <button 
            onClick={() => handleClearCache()}
            className="pwa-status__button pwa-status__button--danger"
          >
            Limpiar Todo
          </button>
        </div>

        {Object.keys(cacheStatus).length > 0 && (
          <div className="pwa-status__cache-info">
            {Object.entries(cacheStatus).map(([cacheName, count]) => (
              <div key={cacheName} className="pwa-status__cache-item">
                <span className="pwa-status__cache-name">{cacheName}</span>
                <span className="pwa-status__cache-count">{count} elementos</span>
                <button 
                  onClick={() => handleClearCache(cacheName)}
                  className="pwa-status__cache-clear"
                  aria-label={`Limpiar cache ${cacheName}`}
                >
                  🗑️
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

/**
 * Componente para gestionar notificaciones push
 */
export const PWANotifications: React.FC = () => {
  const { serviceWorker } = usePWA();
  const { 
    permission, 
    subscription, 
    requestPermission, 
    subscribe, 
    unsubscribe 
  } = usePushNotifications();
  
  const [isLoading, setIsLoading] = useState(false);

  const handleRequestPermission = async () => {
    setIsLoading(true);
    try {
      const granted = await requestPermission();
      if (granted && serviceWorker.registration) {
        await subscribe(serviceWorker.registration);
      }
    } catch (error) {
      console.error('Error con notificaciones:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleUnsubscribe = async () => {
    setIsLoading(true);
    try {
      await unsubscribe();
    } catch (error) {
      console.error('Error desuscribiendo:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const getPermissionText = () => {
    switch (permission) {
      case 'granted':
        return '✓ Permitidas';
      case 'denied':
        return '✗ Denegadas';
      default:
        return '⚡ Pendientes';
    }
  };

  const getPermissionClass = () => {
    switch (permission) {
      case 'granted':
        return 'success';
      case 'denied':
        return 'error';
      default:
        return 'warning';
    }
  };

  return (
    <div className="pwa-notifications">
      <h3>Notificaciones Push</h3>
      
      <div className="pwa-notifications__status">
        <div className="pwa-status__item">
          <span className="pwa-status__label">Estado:</span>
          <span className={`pwa-status__value pwa-status__value--${getPermissionClass()}`}>
            {getPermissionText()}
          </span>
        </div>
        
        <div className="pwa-status__item">
          <span className="pwa-status__label">Suscripción:</span>
          <span className={`pwa-status__value pwa-status__value--${subscription ? 'success' : 'warning'}`}>
            {subscription ? '✓ Activa' : '✗ Inactiva'}
          </span>
        </div>
      </div>

      <div className="pwa-notifications__actions">
        {permission === 'default' && (
          <button 
            onClick={handleRequestPermission}
            disabled={isLoading}
            className="pwa-status__button pwa-status__button--primary"
          >
            {isLoading ? 'Configurando...' : 'Activar Notificaciones'}
          </button>
        )}
        
        {permission === 'granted' && !subscription && (
          <button 
            onClick={handleRequestPermission}
            disabled={isLoading}
            className="pwa-status__button pwa-status__button--primary"
          >
            {isLoading ? 'Suscribiendo...' : 'Suscribirse'}
          </button>
        )}
        
        {subscription && (
          <button 
            onClick={handleUnsubscribe}
            disabled={isLoading}
            className="pwa-status__button pwa-status__button--danger"
          >
            {isLoading ? 'Desuscribiendo...' : 'Desuscribirse'}
          </button>
        )}
      </div>

      {permission === 'denied' && (
        <div className="pwa-notifications__help">
          <p>Las notificaciones están deshabilitadas. Para habilitarlas:</p>
          <ol>
            <li>Haga clic en el ícono de candado en la barra de direcciones</li>
            <li>Cambie el permiso de notificaciones a "Permitir"</li>
            <li>Recargue la página</li>
          </ol>
        </div>
      )}
    </div>
  );
};

/**
 * Indicador de estado offline/online
 */
export const PWAConnectionIndicator: React.FC = () => {
  const { serviceWorker } = usePWA();
  
  if (!serviceWorker.isOffline) {
    return null;
  }

  return (
    <div className="pwa-connection-indicator">
      <div className="pwa-connection-indicator__content">
        <span className="pwa-connection-indicator__icon">📶</span>
        <span className="pwa-connection-indicator__text">
          Modo Offline
        </span>
      </div>
    </div>
  );
};