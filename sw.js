// fit service worker — notifications only (no caching, so the app always loads fresh)
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));

self.addEventListener('push', e => {
  let d = {};
  try { d = e.data ? e.data.json() : {}; } catch (err) { d = { body: e.data ? e.data.text() : '' }; }
  const title = d.title || 'fit';
  e.waitUntil(self.registration.showNotification(title, {
    body: d.body || '',
    icon: d.icon || 'fit-icon-512.png',
    badge: 'fit-icon-512.png',
    tag: d.tag || undefined,
    data: { url: d.url || self.registration.scope },
  }));
});

self.addEventListener('notificationclick', e => {
  e.notification.close();
  const url = (e.notification.data && e.notification.data.url) || self.registration.scope;
  e.waitUntil((async () => {
    const all = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    for (const c of all) { if ('focus' in c) { c.focus(); return; } }
    if (self.clients.openWindow) await self.clients.openWindow(url);
  })());
});
