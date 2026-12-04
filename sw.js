const C = 'dm-v4', SHELL = ['./', 'index.html', 'manifest.json', 'icon.svg'];

self.addEventListener('install', e => {
  /* لا يفشل التثبيت كله إذا غاب ملف واحد */
  e.waitUntil(caches.open(C).then(c => Promise.all(SHELL.map(u => c.add(u).catch(() => {})))));
  self.skipWaiting();
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== C).map(x => caches.delete(x)))));
  self.clients.claim();
});

self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || !u.protocol.startsWith('http') ||
      u.hostname.endsWith('googleapis.com') || u.hostname.endsWith('firebaseio.com')) return;
  e.respondWith(caches.open(C).then(async c => {
    const hit = await c.match(e.request);
    const net = fetch(e.request)
      .then(r => { if (r.status === 200 || r.type === 'opaque') c.put(e.request, r.clone()).catch(() => {}); return r; })
      .catch(() => hit || Response.error());
    return hit || net;
  }));
});
