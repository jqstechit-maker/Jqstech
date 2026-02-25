self.addEventListener('push', (event) => {
  const data = event.data?.json() || {};
  const title = data.title || 'Nova Notificação';
  const options = {
    body: data.body || 'Você recebeu uma nova atualização.',
    icon: '/icon-192x192.png',
    badge: '/badge-72x72.png',
    data: {
      url: data.url || '/'
    }
  };

  event.waitUntil(
    self.registration.showNotification(title, options)
  );
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const urlToOpen = event.notification.data.url || '/';
  event.waitUntil(
    clients.openWindow(urlToOpen)
  );
});
