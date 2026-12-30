/* Só cuida da falta de internet: as páginas sempre vêm da rede, e os dados nunca são guardados aqui. */
const CACHE = 'nivora-offline-1';
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(['/offline.html', '/icones/vidro-192.png'])));
  self.skipWaiting();
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(ks => Promise.all(ks.filter(k => k.startsWith('nivora-') && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if(e.request.mode === 'navigate') e.respondWith(fetch(e.request).catch(() => caches.match('/offline.html')));
  else if(url.origin === location.origin && url.pathname === '/icones/vidro-192.png')
    e.respondWith(fetch(e.request).catch(() => caches.match(e.request)));
});

/* Lembretes enviados pelo servidor. */
self.addEventListener('push', e => {
  let d = {}; try{ d = e.data.json(); }catch(err){}
  e.waitUntil(self.registration.showNotification(d.titulo || 'NIVORA', {
    body: d.corpo || '', icon: '/icones/vidro-192.png', badge: '/icones/selo.png', tag: d.tag || 'nivora', renotify: true, data: {url: d.url || '/'}
  }));
});
self.addEventListener('notificationclick', e => {
  e.notification.close();
  const url = new URL(e.notification.data?.url || '/', location.origin).href;
  e.waitUntil(clients.matchAll({type:'window', includeUncontrolled:true}).then(async abertas => {
    const c = abertas.find(x => new URL(x.url).origin === location.origin);
    if(!c) return clients.openWindow(url);
    await c.focus();
    c.postMessage({ir: url});
  }));
});
