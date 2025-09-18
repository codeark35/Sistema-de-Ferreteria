// Service Worker para Sistema Ferretería
// Versión 1.0 - Cache strategies y offline support

const CACHE_NAME = 'ferreteria-v1.0';
const STATIC_CACHE = 'static-v1.0';
const DYNAMIC_CACHE = 'dynamic-v1.0';
const API_CACHE = 'api-v1.0';

// Recursos para cachear inmediatamente
const PRECACHE_ASSETS = [
  '/',
  '/index.html',
  '/static/js/main.js',
  '/static/css/main.css',
  '/manifest.json',
  '/assets/react.svg',
  '/vite.svg',
];

// Rutas de la SPA para cachear
const SPA_ROUTES = [
  '/',
  '/login',
  '/dashboard',
  '/products',
  '/categories',
  '/sales',
  '/inventory',
  '/reports',
];

// APIs críticas para funcionamiento offline
const CRITICAL_API_ROUTES = [
  '/api/auth/profile',
  '/api/products',
  '/api/categories',
  '/api/brands',
];

// Estrategias de cache
const CACHE_STRATEGIES = {
  CACHE_FIRST: 'cache-first',
  NETWORK_FIRST: 'network-first',
  STALE_WHILE_REVALIDATE: 'stale-while-revalidate',
  NETWORK_ONLY: 'network-only',
  CACHE_ONLY: 'cache-only'
};

/**
 * Evento de instalación - Cachear recursos estáticos
 */
self.addEventListener('install', (event) => {
  console.log('[SW] Instalando Service Worker v1.0');
  
  event.waitUntil(
    Promise.all([
      // Cache de recursos estáticos
      caches.open(STATIC_CACHE).then((cache) => {
        console.log('[SW] Cacheando recursos estáticos');
        return cache.addAll(PRECACHE_ASSETS);
      }),
      
      // Cache de rutas SPA
      caches.open(DYNAMIC_CACHE).then((cache) => {
        console.log('[SW] Preparando cache dinámico');
        return cache.addAll(SPA_ROUTES);
      })
    ]).then(() => {
      console.log('[SW] Instalación completada');
      return self.skipWaiting(); // Forzar activación inmediata
    })
  );
});

/**
 * Evento de activación - Limpiar caches antiguos
 */
self.addEventListener('activate', (event) => {
  console.log('[SW] Activando Service Worker v1.0');
  
  event.waitUntil(
    Promise.all([
      // Limpiar caches obsoletos
      caches.keys().then((cacheNames) => {
        return Promise.all(
          cacheNames
            .filter(cacheName => 
              cacheName !== STATIC_CACHE && 
              cacheName !== DYNAMIC_CACHE && 
              cacheName !== API_CACHE
            )
            .map(cacheName => {
              console.log('[SW] Eliminando cache obsoleto:', cacheName);
              return caches.delete(cacheName);
            })
        );
      }),
      
      // Tomar control inmediato de todas las páginas
      self.clients.claim()
    ]).then(() => {
      console.log('[SW] Activación completada');
    })
  );
});

/**
 * Interceptar requests - Aplicar estrategias de cache
 */
self.addEventListener('fetch', (event) => {
  const { request } = event;
  const url = new URL(request.url);

  // Solo interceptar requests HTTP/HTTPS
  if (!url.protocol.startsWith('http')) {
    return;
  }

  // Determinar estrategia según el tipo de request
  if (url.pathname.startsWith('/api/')) {
    event.respondWith(handleAPIRequest(request));
  } else if (isStaticAsset(request)) {
    event.respondWith(handleStaticAsset(request));
  } else if (isSPARoute(request)) {
    event.respondWith(handleSPARoute(request));
  } else {
    event.respondWith(handleGenericRequest(request));
  }
});

/**
 * Manejar requests de API con estrategia Network First
 */
async function handleAPIRequest(request) {
  const url = new URL(request.url);
  const isCritical = CRITICAL_API_ROUTES.some(route => 
    url.pathname.startsWith(route)
  );
  
  try {
    // Intentar request de red primero
    const networkResponse = await fetch(request);
    
    // Si es exitoso, guardar en cache (solo GET requests)
    if (networkResponse.ok && request.method === 'GET') {
      const cache = await caches.open(API_CACHE);
      cache.put(request, networkResponse.clone());
    }
    
    return networkResponse;
  } catch (error) {
    console.log('[SW] Network failed for API, trying cache:', url.pathname);
    
    // Si falla la red, intentar cache
    const cachedResponse = await caches.match(request);
    
    if (cachedResponse) {
      // Agregar header para indicar que viene del cache
      const headers = new Headers(cachedResponse.headers);
      headers.append('X-Served-By', 'ServiceWorker-Cache');
      
      return new Response(cachedResponse.body, {
        status: cachedResponse.status,
        statusText: cachedResponse.statusText,
        headers: headers
      });
    }
    
    // Si no hay cache y es crítico, devolver respuesta offline
    if (isCritical) {
      return createOfflineResponse(url.pathname);
    }
    
    throw error;
  }
}

/**
 * Manejar assets estáticos con estrategia Cache First
 */
async function handleStaticAsset(request) {
  try {
    // Buscar en cache primero
    const cachedResponse = await caches.match(request);
    if (cachedResponse) {
      return cachedResponse;
    }
    
    // Si no está en cache, buscar en red
    const networkResponse = await fetch(request);
    
    // Guardar en cache para futuras requests
    if (networkResponse.ok) {
      const cache = await caches.open(STATIC_CACHE);
      cache.put(request, networkResponse.clone());
    }
    
    return networkResponse;
  } catch (error) {
    console.log('[SW] Failed to fetch static asset:', request.url);
    throw error;
  }
}

/**
 * Manejar rutas SPA - siempre servir index.html
 */
async function handleSPARoute(request) {
  try {
    // Intentar red primero para tener contenido actualizado
    const networkResponse = await fetch(request);
    
    if (networkResponse.ok) {
      // Guardar en cache dinámico
      const cache = await caches.open(DYNAMIC_CACHE);
      cache.put(request, networkResponse.clone());
      return networkResponse;
    }
    
    throw new Error('Network response not ok');
  } catch (error) {
    // Si falla la red, servir desde cache o index.html
    const cachedResponse = await caches.match(request) ||
                          await caches.match('/index.html');
    
    if (cachedResponse) {
      return cachedResponse;
    }
    
    // Fallback a página offline si no hay nada en cache
    return createOfflinePage();
  }
}

/**
 * Manejar requests genéricos
 */
async function handleGenericRequest(request) {
  try {
    const networkResponse = await fetch(request);
    
    if (networkResponse.ok && request.method === 'GET') {
      const cache = await caches.open(DYNAMIC_CACHE);
      cache.put(request, networkResponse.clone());
    }
    
    return networkResponse;
  } catch (error) {
    const cachedResponse = await caches.match(request);
    return cachedResponse || createOfflineResponse('generic');
  }
}

/**
 * Verificar si es un asset estático
 */
function isStaticAsset(request) {
  const url = new URL(request.url);
  return url.pathname.match(/\.(js|css|png|jpg|jpeg|gif|svg|ico|woff|woff2)$/);
}

/**
 * Verificar si es una ruta SPA
 */
function isSPARoute(request) {
  const url = new URL(request.url);
  return request.method === 'GET' && 
         request.headers.get('accept')?.includes('text/html') &&
         !url.pathname.startsWith('/api/');
}

/**
 * Crear respuesta offline para APIs
 */
function createOfflineResponse(endpoint) {
  const offlineData = {
    error: 'Sin conexión',
    message: 'Esta función requiere conexión a internet',
    offline: true,
    timestamp: new Date().toISOString(),
    endpoint: endpoint
  };
  
  return new Response(JSON.stringify(offlineData), {
    status: 503,
    statusText: 'Service Unavailable',
    headers: {
      'Content-Type': 'application/json',
      'X-Served-By': 'ServiceWorker-Offline'
    }
  });
}

/**
 * Crear página offline
 */
function createOfflinePage() {
  const offlineHTML = `
    <!DOCTYPE html>
    <html lang="es">
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>Sin Conexión - Sistema Ferretería</title>
      <style>
        body {
          font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Roboto', sans-serif;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          min-height: 100vh;
          margin: 0;
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          color: white;
          text-align: center;
          padding: 20px;
        }
        .offline-container {
          max-width: 400px;
          padding: 2rem;
          background: rgba(255, 255, 255, 0.1);
          border-radius: 10px;
          backdrop-filter: blur(10px);
        }
        .offline-icon {
          font-size: 4rem;
          margin-bottom: 1rem;
        }
        h1 {
          margin: 0 0 1rem 0;
          font-size: 1.5rem;
        }
        p {
          margin: 0 0 1.5rem 0;
          opacity: 0.9;
        }
        .retry-button {
          background: #4CAF50;
          color: white;
          border: none;
          padding: 12px 24px;
          border-radius: 6px;
          cursor: pointer;
          font-size: 1rem;
          transition: background-color 0.3s;
        }
        .retry-button:hover {
          background: #45a049;
        }
      </style>
    </head>
    <body>
      <div class="offline-container">
        <div class="offline-icon">📶</div>
        <h1>Sin Conexión</h1>
        <p>No se puede conectar al servidor. Verifique su conexión a internet e intente nuevamente.</p>
        <button class="retry-button" onclick="window.location.reload()">
          Reintentar
        </button>
      </div>
      <script>
        // Auto-retry cuando vuelva la conexión
        window.addEventListener('online', () => {
          window.location.reload();
        });
      </script>
    </body>
    </html>
  `;
  
  return new Response(offlineHTML, {
    status: 200,
    headers: {
      'Content-Type': 'text/html',
      'X-Served-By': 'ServiceWorker-Offline'
    }
  });
}

/**
 * Manejar mensajes del cliente
 */
self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
  
  if (event.data && event.data.type === 'CACHE_STATUS') {
    // Enviar estado del cache al cliente
    getCacheStatus().then(status => {
      event.ports[0].postMessage(status);
    });
  }
  
  if (event.data && event.data.type === 'CLEAR_CACHE') {
    // Limpiar cache específico
    clearSpecificCache(event.data.cacheName).then(result => {
      event.ports[0].postMessage(result);
    });
  }
});

/**
 * Obtener estado del cache
 */
async function getCacheStatus() {
  const cacheNames = await caches.keys();
  const status = {};
  
  for (const cacheName of cacheNames) {
    const cache = await caches.open(cacheName);
    const keys = await cache.keys();
    status[cacheName] = keys.length;
  }
  
  return status;
}

/**
 * Limpiar cache específico
 */
async function clearSpecificCache(cacheName) {
  try {
    const deleted = await caches.delete(cacheName);
    return { success: deleted, cacheName };
  } catch (error) {
    return { success: false, error: error.message, cacheName };
  }
}

/**
 * Background Sync para requests fallidos
 */
self.addEventListener('sync', (event) => {
  if (event.tag === 'background-sync-sales') {
    event.waitUntil(syncPendingSales());
  }
  
  if (event.tag === 'background-sync-inventory') {
    event.waitUntil(syncPendingInventory());
  }
});

/**
 * Sincronizar ventas pendientes
 */
async function syncPendingSales() {
  try {
    // Implementar lógica de sincronización
    console.log('[SW] Sincronizando ventas pendientes...');
    
    // Aquí iría la lógica para enviar datos almacenados localmente
    // cuando se recupere la conexión
    
    return Promise.resolve();
  } catch (error) {
    console.error('[SW] Error sincronizando ventas:', error);
    throw error;
  }
}

/**
 * Sincronizar inventario pendiente
 */
async function syncPendingInventory() {
  try {
    console.log('[SW] Sincronizando inventario pendiente...');
    
    // Lógica de sincronización de inventario
    
    return Promise.resolve();
  } catch (error) {
    console.error('[SW] Error sincronizando inventario:', error);
    throw error;
  }
}

/**
 * Push notifications
 */
self.addEventListener('push', (event) => {
  if (event.data) {
    const data = event.data.json();
    
    const options = {
      body: data.body || 'Nueva notificación del Sistema Ferretería',
      icon: '/icon-192.png',
      badge: '/icon-72.png',
      tag: data.tag || 'default',
      renotify: true,
      requireInteraction: data.requireInteraction || false,
      actions: data.actions || []
    };
    
    event.waitUntil(
      self.registration.showNotification(data.title || 'Sistema Ferretería', options)
    );
  }
});

/**
 * Manejar clicks en notificaciones
 */
self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  
  if (event.action === 'view') {
    // Abrir la aplicación en una pestaña específica
    event.waitUntil(
      self.clients.openWindow(event.notification.data.url || '/')
    );
  } else {
    // Acción por defecto - abrir la aplicación
    event.waitUntil(
      self.clients.matchAll().then(clients => {
        if (clients.length > 0) {
          return clients[0].focus();
        } else {
          return self.clients.openWindow('/');
        }
      })
    );
  }
});

console.log('[SW] Service Worker cargado correctamente v1.0');