/* الموقع بيفتح فوراً من الجهاز حتى لو النت ضعيف، وبيستقبل الإشعارات.
   V وFILES بيكتبهن tools/release.py مع كل نسخة جديدة: لا تعدّلهن بالإيد. */
const V = '7e26781153', FILES = ["./", "app.css", "fonts/alx-ar.woff2", "fonts/alx-la-800.woff2", "fonts/taj-ar-500.woff2", "fonts/taj-ar-700.woff2", "fonts/taj-la-500.woff2", "fonts/taj-la-700.woff2", "icons/180.png", "icons/192.png", "icons/512.png", "icons/badge.png", "icons/face.png", "icons/logo.png", "icons/mask.png", "icons/qr.svg", "js/admin.js", "js/api.js", "js/backup.js", "js/config.js", "js/demo.js", "js/device.js", "js/guard.js", "js/lib.js", "js/main.js", "js/model.js", "js/pic.js", "js/talk.js", "js/teacher.js", "js/ui.js", "js/words.js", "manifest.webmanifest", "viewer.html"];
const CACHE = 'pt-' + V, DATA = 'pt-data', HOME = new URL('./', self.registration.scope).href;

self.addEventListener('install', (e) => { e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES.map((f) => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())); });
self.addEventListener('activate', (e) => { e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k.startsWith('pt-') && k !== CACHE && k !== DATA).map((k) => caches.delete(k)))).then(() => self.clients.claim())); });

const late = (ms) => new Promise((_, no) => setTimeout(no, ms));
/* بيانات الأرشيف: من النت أول، وإذا النت نايم من آخر نسخة عالجهاز */
async function data(req) {
  const c = await caches.open(DATA), key = req.url.split('?')[0], net = fetch(req).then((r) => { if (r.ok) c.put(key, r.clone()); return r; });
  const old = await c.match(key); if (!old) return net;
  try { return await Promise.race([net, late(5000)]); } catch (e) { net.catch(() => {}); return old; }
}
self.addEventListener('fetch', (e) => {
  const q = e.request, u = new URL(q.url); if (q.method !== 'GET' || u.origin !== location.origin) return;
  if (/\/curriculum\/data\/(subjects|lessons)\.json$/.test(u.pathname)) { e.respondWith(data(q)); return; }
  if (!u.href.startsWith(HOME)) return;
  e.respondWith(caches.open(CACHE).then((c) => c.match(q.mode === 'navigate' && !u.pathname.endsWith('/viewer.html') ? HOME : q, { ignoreSearch: true })).then((r) => r || fetch(q)));
});

self.addEventListener('push', (e) => {
  let d = {}; try { d = e.data.json(); } catch (x) { /* بلا نص */ }
  e.waitUntil(Promise.all([
    self.registration.showNotification(d.title || 'بروفيسور', { body: d.body || 'هناك جديد على الموقع.', tag: d.tag || undefined, renotify: !!d.tag, data: { go: d.go || '' }, icon: 'icons/192.png', badge: 'icons/badge.png', dir: 'rtl', lang: 'ar' }),
    self.clients.matchAll({ type: 'window' }).then((w) => w.forEach((c) => c.postMessage('push'))),
    // منخبّر السيرفر إنو وصل: هيك منعرف إذا المشكلة بالبعت أو بالموبايل
    d.ack && self.registration.pushManager.getSubscription().then((x) => x && fetch(d.ack, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ op: 'seen', endpoint: x.endpoint }) })).catch(() => {})
  ]));
});
self.addEventListener('notificationclick', (e) => {
  e.notification.close(); const go = (e.notification.data || {}).go || '';
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((w) => {
    const c = w.find((x) => x.url.startsWith(HOME) && !/[?&]demo\b/.test(x.url)); if (c) { c.postMessage({ go }); return c.focus(); }
    return self.clients.openWindow(HOME + go);
  }));
});
