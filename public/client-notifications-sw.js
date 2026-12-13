/* Push notifications contain no project details; clients sign in to view them. */
self.addEventListener('push', event => {
  event.waitUntil(self.registration.showNotification('Altraware client portal', {
    body: 'You have a new update. Sign in to view it.',
    icon: '/altraware-logo.png',
    data: { url: '/portal' },
    tag: 'altraware-client-update',
  }));
});
self.addEventListener('notificationclick', event => {
  event.notification.close();
  event.waitUntil(clients.matchAll({type:'window',includeUncontrolled:true}).then(windows => {
    const existing=windows.find(w=>new URL(w.url).origin===self.location.origin && new URL(w.url).pathname==='/portal');
    return existing ? existing.focus() : clients.openWindow('/portal');
  }));
});
