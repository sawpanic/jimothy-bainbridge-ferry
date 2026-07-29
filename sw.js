/* One-release cleanup worker.
   The short-lived illustrated PWA registered a cache-first worker. The restored
   procedural game does not register a service worker, so this replacement only
   clears that stale cache, relinquishes control, and reloads existing clients. */
self.addEventListener('install', () => self.skipWaiting());

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys
      .filter(key => key.startsWith('jimothy-precache-') || key.includes('workbox'))
      .map(key => caches.delete(key)));
    await self.registration.unregister();
    const windows = await self.clients.matchAll({ type: 'window' });
    for (const client of windows) client.navigate(client.url);
  })());
});
