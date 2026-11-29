const CACHE_NAME = 'shixinjie-notify-only-v1';

self.addEventListener('install', event => {
  self.skipWaiting();
});
self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(keys => Promise.all(keys.map(k => caches.delete(k))))
    .then(() => self.clients.claim())
  );
});

// 不拦截、不缓存任何资源，全部放行
self.addEventListener('fetch', event => {
  event.respondWith(fetch(event.request));
});

// 通知点击跳转
self.addEventListener('notificationclick', event => {
  event.notification.close();
  const chatId = event.notification.data?.chatId;
  const url = chatId ? `./#chat/${chatId}` : './';
  event.waitUntil(
    clients.matchAll({ type: 'window', includeUncontrolled: true })
    .then(clientsList => {
      for (const client of clientsList) {
        if (client.url === url && 'focus' in client) return client.focus();
      }
      if (clients.openWindow) return clients.openWindow(url);
    })
  )
});
