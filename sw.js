// Cache the standalone game on the device. Only a fully populated version
// replaces the existing copy. Game progress lives separately in localStorage.
const version = 'xianting-3ae9a035184f4f'
const root = new URL('./', self.location.href).href
const files = ["apple-touch-icon.png","icon-192.png","icon-512.png","index.html","manifest.webmanifest","OFL.txt"]
self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(version)
    await cache.addAll(files.map(file => new Request(new URL(file === 'index.html' ? './' : file,root),{cache:'reload',credentials:'omit'})))
    await self.skipWaiting()
  })())
})
self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    for (const key of await caches.keys()) {
      if (key.startsWith('xianting-') && key !== version) await caches.delete(key)
    }
    await self.clients.claim()
  })())
})
self.addEventListener('fetch', event => {
  const url = new URL(event.request.url)
  if (!url.href.startsWith(root) || event.request.method !== 'GET') return
  url.hash = ''
  url.search = ''
  if (url.href === root+'index.html') url.href = root
  if (url.href !== root && !files.includes(url.href.slice(root.length))) return
  event.respondWith(caches.open(version).then(cache => cache.match(url.href)).then(hit => hit || fetch(event.request)))
})
