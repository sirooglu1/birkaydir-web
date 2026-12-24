// Yalnızca bildirimler içindir; sayfayı önbelleğe almaz.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));
const KOK = new URL('./', self.location.href).href;

self.addEventListener('push', (e) => {
  let b = {};
  try { b = e.data.json(); } catch (_) {}
  e.waitUntil(self.registration.showNotification(b.baslik || 'Birkaydır', { body: b.metin || '', icon: KOK + 'icons/Icon-192.png', tag: b.id, data: { id: b.id } }));
});

self.addEventListener('notificationclick', (e) => {
  e.notification.close();
  const id = (e.notification.data || {}).id || '';
  e.waitUntil((async () => {
    const acik = (await self.clients.matchAll({ type: 'window', includeUncontrolled: true })).find((c) => c.url.startsWith(KOK));
    if (acik) {
      acik.postMessage({ haber: id });
      return acik.focus();
    }
    return self.clients.openWindow(KOK + '?haber=' + encodeURIComponent(id));
  })());
});
