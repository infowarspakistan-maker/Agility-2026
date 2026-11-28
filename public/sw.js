const CACHE_NAME = 'agility-travels-v2';
const ASSETS_TO_CACHE = [
  '/',
  '/index.html',
  '/manifest.json',
  '/icon-512.jpg',
  '/offline.html'
];

// Install Event
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      console.log('[Service Worker] Pre-caching offline fallbacks and essential assets');
      return cache.addAll(ASSETS_TO_CACHE);
    }).then(() => self.skipWaiting())
  );
});

// Activate Event
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames.map((cache) => {
          if (cache !== CACHE_NAME) {
            console.log('[Service Worker] Clearing old cache:', cache);
            return caches.delete(cache);
          }
        })
      );
    }).then(() => self.clients.claim())
  );
});

// Fetch Event (Network-first with cache-fallback for navigation, Stale-while-revalidate for assets)
self.addEventListener('fetch', (event) => {
  const request = event.request;
  
  // Allow external images to be cached
  const isExternalImage = 
    request.destination === 'image' && 
    (request.url.includes('images.unsplash.com') || 
     request.url.includes('firebasestorage.googleapis.com'));

  // Never intercept or cache Vite dev modules, source files, or backend API routes
  const url = new URL(request.url);
  if (
    url.pathname.startsWith('/node_modules/') ||
    url.pathname.startsWith('/src/') ||
    url.pathname.startsWith('/@') ||
    url.pathname.startsWith('/api/')
  ) {
    return;
  }

  // Skip cross-origin non-image or non-GET requests (such as Firestore APIs, login, etc.)
  if (request.method !== 'GET' || (!request.url.startsWith(self.location.origin) && !isExternalImage)) {
    return;
  }

  // Handle navigation requests (pages)
  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request)
        .then((response) => {
          // Clone and cache the page for future offline use
          const responseCopy = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(request, responseCopy));
          return response;
        })
        .catch(() => {
          // If network fails, try the cache
          return caches.match(request).then((cachedResponse) => {
            if (cachedResponse) {
              return cachedResponse;
            }
            // Return offline.html fallback if not cached
            return caches.match('/offline.html');
          });
        })
    );
    return;
  }

  // Handle static assets (JS, CSS, Images, Fonts)
  event.respondWith(
    caches.match(request).then((cachedResponse) => {
      if (cachedResponse) {
        // Fetch in background to update cache (Stale-While-Revalidate)
        fetch(request)
          .then((networkResponse) => {
            if (networkResponse.status === 200) {
              caches.open(CACHE_NAME).then((cache) => cache.put(request, networkResponse));
            }
          })
          .catch(() => {/* Ignore network errors during background sync */});
          
        return cachedResponse;
      }

      // Fallback to network
      return fetch(request).then((networkResponse) => {
        if (!networkResponse || networkResponse.status !== 200) {
          return networkResponse;
        }
        
        // Cache newly fetched assets
        const responseToCache = networkResponse.clone();
        caches.open(CACHE_NAME).then((cache) => {
          cache.put(request, responseToCache);
        });
        
        return networkResponse;
      }).catch(() => {
        // Fallback for image requests if network and cache fail
        if (request.destination === 'image') {
          return caches.match('/icon-512.jpg');
        }
      });
    })
  );
});
