/* v3 のアプリと鑑賞ページを保存。ほかの版のキャッシュには触れない。 */
const CACHE = 'mini-suisou3-v3.0.0-beta4';
const FILES = ['./', './index.html', './clione-lab.html', './clione-lab-original-volume.html', './reef/tatsu-angles.webp', './reef/kuma-angles.webp', './reef/mendako-angles.webp', './manifest.webmanifest', './icons/icon.svg', './icons/icon-192.png', './icons/icon-512.png', './icons/maskable-512.png'];
const scope = self.registration.scope;
const page = path => new URL(path, scope).href;
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(path => new Request(page(path), {cache:'reload'})))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE && k.startsWith('mini-suisou3-')).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || !req.url.startsWith(scope)) return;
  e.respondWith(caches.open(CACHE).then(async c => {
    try {
      const hit = await c.match(req, {ignoreSearch:true});
      if (hit) return hit;
      const res = await fetch(req);
      if (res.ok) await c.put(req, res.clone()).catch(() => {});
      return res;
    } catch {
      if (req.mode !== 'navigate') return Response.error();
      return (await c.match(page('./index.html'))) || Response.error();
    }
  }));
});
