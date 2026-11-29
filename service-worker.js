self.addEventListener('install', (e) => {
  self.skipWaiting();
});
self.addEventListener('activate', (e) => {
  e.waitUntil(clients.claim());
});
// ===== 通知相关 =====
// 点击通知后，打开/聚焦你的网站
self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  event.waitUntil(
    clients.matchAll({ type: 'window', includeUncontrolled: true }).then((clientList) => {
      // 如果已经打开过页面，直接切过去
      for (const client of clientList) {
        if (client.url.includes(self.registration.scope) && 'focus' in client) {
          return client.focus();
        }
      }
      // 没打开过就新开一个页面
      return clients.openWindow(self.registration.scope);
    })
  );
});

// 备用：以后接后端推送时的推送事件监听
self.addEventListener('push', (event) => {
  let data = { title: '拾心界', body: '收到一条新消息' };
  if (event.data) {
    try { 
      data = event.data.json(); 
    } catch (e) { 
      data.body = event.data.text(); 
    }
  }
  event.waitUntil(
    self.registration.showNotification(data.title, {
      body: data.body,
      icon: '网站图标.svg',
      badge: '网站图标.svg',
      dir: 'ltr'
    })
  );
});
