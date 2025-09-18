import { useState, useEffect, useCallback } from 'react';

export interface PWAInstallPrompt extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

declare global {
  interface WindowEventMap {
    beforeinstallprompt: PWAInstallPrompt;
  }
  
  interface Navigator {
    standalone?: boolean;
  }
}

export interface ServiceWorkerState {
  isSupported: boolean;
  isRegistered: boolean;
  isInstalled: boolean;
  isUpdateAvailable: boolean;
  isOffline: boolean;
  registration: ServiceWorkerRegistration | null;
}

export interface PWAState {
  isInstallable: boolean;
  isInstalled: boolean;
  showInstallPrompt: boolean;
  installPrompt: PWAInstallPrompt | null;
  serviceWorker: ServiceWorkerState;
}

export interface PWAActions {
  installPWA: () => Promise<boolean>;
  dismissInstallPrompt: () => void;
  updateServiceWorker: () => Promise<boolean>;
  unregisterServiceWorker: () => Promise<boolean>;
  clearCache: (cacheName?: string) => Promise<boolean>;
  getCacheStatus: () => Promise<Record<string, number>>;
}

/**
 * Hook para gestión completa de PWA
 */
export function usePWA(): PWAState & PWAActions {
  const [state, setState] = useState<PWAState>({
    isInstallable: false,
    isInstalled: false,
    showInstallPrompt: false,
    installPrompt: null,
    serviceWorker: {
      isSupported: 'serviceWorker' in navigator,
      isRegistered: false,
      isInstalled: false,
      isUpdateAvailable: false,
      isOffline: !navigator.onLine,
      registration: null,
    }
  });

  /**
   * Detectar si la app ya está instalada
   */
  const checkIfInstalled = useCallback(() => {
    // Método 1: Detectar modo display standalone
    const isStandalone = window.matchMedia('(display-mode: standalone)').matches;
    
    // Método 2: Detectar iOS Safari standalone
    const isIOSStandalone = window.navigator.standalone === true;
    
    // Método 3: Detectar Android TWA
    const isAndroidTWA = document.referrer.includes('android-app://');
    
    return isStandalone || isIOSStandalone || isAndroidTWA;
  }, []);

  /**
   * Registrar Service Worker
   */
  const registerServiceWorker = useCallback(async () => {
    if (!state.serviceWorker.isSupported) {
      console.warn('[PWA] Service Worker no soportado');
      return;
    }

    try {
      const registration = await navigator.serviceWorker.register('/sw.js', {
        scope: '/',
        updateViaCache: 'none' // Siempre verificar actualizaciones
      });

      console.log('[PWA] Service Worker registrado:', registration.scope);

      setState(prev => ({
        ...prev,
        serviceWorker: {
          ...prev.serviceWorker,
          isRegistered: true,
          isInstalled: registration.active !== null,
          registration
        }
      }));

      // Escuchar cambios de estado
      registration.addEventListener('updatefound', () => {
        const newWorker = registration.installing;
        
        if (newWorker) {
          newWorker.addEventListener('statechange', () => {
            if (newWorker.state === 'installed' && navigator.serviceWorker.controller) {
              console.log('[PWA] Nueva versión disponible');
              setState(prev => ({
                ...prev,
                serviceWorker: {
                  ...prev.serviceWorker,
                  isUpdateAvailable: true
                }
              }));
            }
          });
        }
      });

      return registration;
    } catch (error) {
      console.error('[PWA] Error registrando Service Worker:', error);
    }
  }, [state.serviceWorker.isSupported]);

  /**
   * Escuchar evento beforeinstallprompt
   */
  const setupInstallPrompt = useCallback(() => {
    const handleBeforeInstallPrompt = (event: Event) => {
      event.preventDefault();
      
      console.log('[PWA] Install prompt disponible');
      
      setState(prev => ({
        ...prev,
        isInstallable: true,
        showInstallPrompt: true,
        installPrompt: event as PWAInstallPrompt
      }));
    };

    const handleAppInstalled = () => {
      console.log('[PWA] App instalada');
      
      setState(prev => ({
        ...prev,
        isInstalled: true,
        isInstallable: false,
        showInstallPrompt: false,
        installPrompt: null
      }));
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    window.addEventListener('appinstalled', handleAppInstalled);

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
      window.removeEventListener('appinstalled', handleAppInstalled);
    };
  }, []);

  /**
   * Escuchar cambios de conectividad
   */
  const setupConnectivityListeners = useCallback(() => {
    const updateOnlineStatus = () => {
      setState(prev => ({
        ...prev,
        serviceWorker: {
          ...prev.serviceWorker,
          isOffline: !navigator.onLine
        }
      }));
    };

    window.addEventListener('online', updateOnlineStatus);
    window.addEventListener('offline', updateOnlineStatus);

    return () => {
      window.removeEventListener('online', updateOnlineStatus);
      window.removeEventListener('offline', updateOnlineStatus);
    };
  }, []);

  /**
   * Instalar PWA
   */
  const installPWA = useCallback(async (): Promise<boolean> => {
    if (!state.installPrompt) {
      console.warn('[PWA] No hay prompt de instalación disponible');
      return false;
    }

    try {
      await state.installPrompt.prompt();
      const { outcome } = await state.installPrompt.userChoice;
      
      console.log('[PWA] Resultado de instalación:', outcome);
      
      if (outcome === 'accepted') {
        setState(prev => ({
          ...prev,
          isInstalled: true,
          isInstallable: false,
          showInstallPrompt: false,
          installPrompt: null
        }));
        return true;
      }
      
      return false;
    } catch (error) {
      console.error('[PWA] Error durante instalación:', error);
      return false;
    }
  }, [state.installPrompt]);

  /**
   * Descartar prompt de instalación
   */
  const dismissInstallPrompt = useCallback(() => {
    setState(prev => ({
      ...prev,
      showInstallPrompt: false
    }));
  }, []);

  /**
   * Actualizar Service Worker
   */
  const updateServiceWorker = useCallback(async (): Promise<boolean> => {
    if (!state.serviceWorker.registration) {
      return false;
    }

    try {
      await state.serviceWorker.registration.update();
      
      // Enviar mensaje para skipWaiting
      const registration = state.serviceWorker.registration;
      if (registration.waiting) {
        registration.waiting.postMessage({ type: 'SKIP_WAITING' });
        
        // Recargar la página después del update
        window.location.reload();
      }
      
      return true;
    } catch (error) {
      console.error('[PWA] Error actualizando Service Worker:', error);
      return false;
    }
  }, [state.serviceWorker.registration]);

  /**
   * Desregistrar Service Worker
   */
  const unregisterServiceWorker = useCallback(async (): Promise<boolean> => {
    if (!state.serviceWorker.registration) {
      return false;
    }

    try {
      const result = await state.serviceWorker.registration.unregister();
      
      setState(prev => ({
        ...prev,
        serviceWorker: {
          ...prev.serviceWorker,
          isRegistered: false,
          isInstalled: false,
          registration: null
        }
      }));
      
      return result;
    } catch (error) {
      console.error('[PWA] Error desregistrando Service Worker:', error);
      return false;
    }
  }, [state.serviceWorker.registration]);

  /**
   * Limpiar cache
   */
  const clearCache = useCallback(async (cacheName?: string): Promise<boolean> => {
    if (!state.serviceWorker.registration) {
      return false;
    }

    try {
      const messageChannel = new MessageChannel();
      
      const promise = new Promise<boolean>((resolve) => {
        messageChannel.port1.onmessage = (event) => {
          resolve(event.data.success || false);
        };
      });

      state.serviceWorker.registration.active?.postMessage({
        type: 'CLEAR_CACHE',
        cacheName
      }, [messageChannel.port2]);

      return await promise;
    } catch (error) {
      console.error('[PWA] Error limpiando cache:', error);
      return false;
    }
  }, [state.serviceWorker.registration]);

  /**
   * Obtener estado del cache
   */
  const getCacheStatus = useCallback(async (): Promise<Record<string, number>> => {
    if (!state.serviceWorker.registration) {
      return {};
    }

    try {
      const messageChannel = new MessageChannel();
      
      const promise = new Promise<Record<string, number>>((resolve) => {
        messageChannel.port1.onmessage = (event) => {
          resolve(event.data || {});
        };
      });

      state.serviceWorker.registration.active?.postMessage({
        type: 'CACHE_STATUS'
      }, [messageChannel.port2]);

      return await promise;
    } catch (error) {
      console.error('[PWA] Error obteniendo estado del cache:', error);
      return {};
    }
  }, [state.serviceWorker.registration]);

  // Inicialización
  useEffect(() => {
    // Verificar si ya está instalada
    const isInstalled = checkIfInstalled();
    setState(prev => ({
      ...prev,
      isInstalled
    }));

    // Configurar listeners
    const cleanup1 = setupInstallPrompt();
    const cleanup2 = setupConnectivityListeners();

    // Registrar Service Worker
    registerServiceWorker();

    return () => {
      cleanup1();
      cleanup2();
    };
  }, [checkIfInstalled, setupInstallPrompt, setupConnectivityListeners, registerServiceWorker]);

  return {
    ...state,
    installPWA,
    dismissInstallPrompt,
    updateServiceWorker,
    unregisterServiceWorker,
    clearCache,
    getCacheStatus,
  };
}

/**
 * Hook para notificaciones push
 */
export function usePushNotifications() {
  const [permission, setPermission] = useState<NotificationPermission>('default');
  const [subscription, setSubscription] = useState<PushSubscription | null>(null);

  /**
   * Solicitar permisos de notificación
   */
  const requestPermission = useCallback(async (): Promise<boolean> => {
    if (!('Notification' in window)) {
      console.warn('[PWA] Notificaciones no soportadas');
      return false;
    }

    try {
      const result = await Notification.requestPermission();
      setPermission(result);
      return result === 'granted';
    } catch (error) {
      console.error('[PWA] Error solicitando permisos:', error);
      return false;
    }
  }, []);

  /**
   * Suscribirse a push notifications
   */
  const subscribe = useCallback(async (registration: ServiceWorkerRegistration): Promise<PushSubscription | null> => {
    try {
      const subscription = await registration.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: import.meta.env.VITE_VAPID_PUBLIC_KEY
      });

      setSubscription(subscription);
      
      // Enviar suscripción al servidor
      await fetch('/api/push/subscribe', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(subscription),
      });

      return subscription;
    } catch (error) {
      console.error('[PWA] Error suscribiéndose a push:', error);
      return null;
    }
  }, []);

  /**
   * Desuscribirse de push notifications
   */
  const unsubscribe = useCallback(async (): Promise<boolean> => {
    if (!subscription) {
      return false;
    }

    try {
      await subscription.unsubscribe();
      setSubscription(null);
      
      // Notificar al servidor
      await fetch('/api/push/unsubscribe', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ endpoint: subscription.endpoint }),
      });

      return true;
    } catch (error) {
      console.error('[PWA] Error desuscribiéndose:', error);
      return false;
    }
  }, [subscription]);

  useEffect(() => {
    setPermission(Notification.permission);
  }, []);

  return {
    permission,
    subscription,
    requestPermission,
    subscribe,
    unsubscribe,
  };
}