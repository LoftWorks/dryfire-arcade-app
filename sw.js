/*
 * Dryfire Arcade service worker: notifications only. It does not cache the
 * app (the app always loads fresh from the server, see updateCheck.ts).
 */
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));

self.addEventListener('push', (e) => {
  let n = { title: 'Dryfire Arcade', body: '', tag: 'dryfire' };
  try {
    n = { ...n, ...e.data.json() };
  } catch (_) {
    // Not a message from the app's service: show the plain title.
  }
  // Tell the open app (if any) so its event log can show when notifications ring.
  const told = self.clients
    .matchAll({ type: 'window', includeUncontrolled: true })
    .then((wins) => wins.forEach((w) => w.postMessage({ type: 'push', tag: n.tag })))
    .catch(() => undefined);
  e.waitUntil(
    told.then(() => self.registration.showNotification(n.title, {
      body: n.body,
      tag: n.tag,
      renotify: n.tag.startsWith('turn-') || n.tag.startsWith('chat-'),
      icon: 'icon-192.png?v=sage',
      badge: 'icon-192.png?v=sage',
    })),
  );
});

// Tapping a notification opens the app (or brings it to the front).
self.addEventListener('notificationclick', (e) => {
  e.notification.close();
  e.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((wins) => {
      for (const w of wins) if ('focus' in w) return w.focus();
      return self.clients.openWindow('./');
    }),
  );
});
