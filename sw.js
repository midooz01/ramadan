/* الصفحة: من النت الأول عشان أي تحديث يوصل فوراً، ولو مفيش نت من النسخة المحفوظة */
var C = 'dawra-9', SHELL = ['./', 'config.js', 'manifest.webmanifest', 'fonts/fonts.css', 'icon-192.png'];
self.addEventListener('install', function (e) { self.skipWaiting(); e.waitUntil(caches.open(C).then(function (c) { return c.addAll(SHELL); })); });
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (k) { return Promise.all(k.filter(function (x) { return /^dawra-/.test(x) && x !== C; }).map(function (x) { return caches.delete(x); })); }).then(function () { return self.clients.claim(); }));
});
self.addEventListener('fetch', function (e) {
  var r = e.request;
  if (r.method !== 'GET' || new URL(r.url).origin !== location.origin) return;
  function net() { return fetch(r).then(function (x) { if (x.ok) { var y = x.clone(); e.waitUntil(caches.open(C).then(function (c) { return c.put(r.mode === 'navigate' ? './' : r, y); })); } return x; }); }
  if (/\.(woff2|png)$/.test(new URL(r.url).pathname)) return e.respondWith(caches.match(r).then(function (x) { return x || net(); }));
  e.respondWith(net().catch(function () { return caches.match(r.mode === 'navigate' ? './' : r).then(function (x) { return x || Response.error(); }); }));
});
self.addEventListener('push', function (e) {
  var d = {}; try { d = e.data ? e.data.json() : {}; } catch (x) {}
  e.waitUntil(self.registration.showNotification(d.title || 'الدورة الرمضانية', { body: d.body || 'فيه جديد في البطولة', tag: d.tag || 'info', renotify: true, icon: 'icon-192.png', badge: 'badge.png', dir: 'rtl', lang: 'ar' }));
});
self.addEventListener('notificationclick', function (e) {
  e.notification.close();
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(function (l) {
    var w = l.filter(function (x) { return x.url.indexOf(self.registration.scope) === 0; })[0];
    return w ? w.focus() : self.clients.openWindow('./');
  }));
});
