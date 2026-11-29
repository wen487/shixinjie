const CACHE_NAME = 'shixinjie-cache-v1';
// 预缓存资源，按需增删
const ASSETS = [
  './',
  './index.html',
  './manifest.json'
];

// SW安装，缓存资源
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => cache.addAll(ASSETS))
      .then(() => self.skipWaiting())
  );
});

// SW激活，清理旧缓存
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then(cacheNames => {
      return Promise.all(
        cacheNames.filter(name => name !== CACHE_NAME)
          .map(name => caches.delete(name))
      )
    }).then(() => self.clients.claim())
  );
});

// 资源请求拦截（缓存优先）
self.addEventListener('fetch', (event) => {
  event.respondWith(
    caches.match(event.request)
      .then(cachedRes => cachedRes || fetch(event.request))
  );
});

// 【可选】如果后面要上Web Push推送，这里是推送事件监听（现在先占位，兼容后续扩展）
self.addEventListener('push', (event) => {
  if (!event.data) return;
  const data = event.data.json();
  const title = data.title || '拾心界通知';
  const options = {
    body: data.body || '你收到一条新消息',
    icon: './icon.png',
    badge: './icon.png'
  };
  event.waitUntil(self.registration.showNotification(title, options));
});

// 点击通知打开页面
self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  event.waitUntil(
    clients.matchAll({ type: 'window' }).then(clientList => {
      for (const client of clientList) {
        if (client.url === '/' && 'focus' in client) return client.focus();
      }
      if (clients.openWindow) return clients.openWindow('./index.html');
    })
  );
});
