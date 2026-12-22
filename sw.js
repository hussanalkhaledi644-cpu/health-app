// Offline support. Bump VERSION here and in js/app.js whenever any listed file changes.
const VERSION = 'swollywoo-7';
const FILES = ['./', 'index.html', 'manifest.webmanifest', 'css/app.css', 'js/app.js', 'js/figures.js', 'js/program.js', 'js/scene.js', 'js/store.js',
  'fonts/cabin-latin-wght-normal.woff2', 'fonts/londrina-solid-latin-400-normal.woff2', 'fonts/londrina-solid-latin-900-normal.woff2',
  'icons/icon-180.png', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/texture.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(VERSION).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil((async () => {
  const old = (await caches.keys()).filter(k => k.startsWith('swollywoo-') && k !== VERSION);
  await Promise.all(old.map(k => caches.delete(k)));
  await self.clients.claim();
  // Versions 1 to 6 could not refresh themselves, so do it for them once.
  if (old.some(k => /^swollywoo-[1-6]$/.test(k))) for (const c of await self.clients.matchAll({ type: 'window' })) c.navigate(c.url).catch(() => {});
})()));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(caches.open(VERSION).then(c => c.match(e.request, { ignoreSearch: true })).then(hit => hit || fetch(e.request)));
});
