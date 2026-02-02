const CACHE_NAME = 'vue-shell-v1'
const SHELL = [
  '/',
  '/index.html',
  '/manifest.webmanifest',
  '/icons/icon-192.png',
  '/icons/icon-512.png',
  '/image/hero.jpg',
]

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE_NAME).then(c => c.addAll(SHELL)))
  self.skipWaiting()
})

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const keys = await caches.keys()
    await Promise.all(keys.filter(k => k !== CACHE_NAME).map(k => caches.delete(k)))
    await self.clients.claim()
  })())
})

self.addEventListener('fetch', (event) => {
  const req = event.request
  const url = new URL(req.url)

  if (req.mode === 'navigate') {
    event.respondWith((async () => {
      try {
        const fresh = await fetch(req)
        const cache = await caches.open(CACHE_NAME)
        cache.put('/index.html', fresh.clone())
        return fresh
      } catch {
        return (await caches.match('/index.html')) || new Response('Offline', { status: 503 })
      }
    })())
    return
  }

  if (url.origin !== location.origin) return

  
  if (
    url.pathname.startsWith('/assets/') ||
    /\.(js|css|png|jpg|jpeg|webp|svg|ico)$/.test(url.pathname)
  ) {
    event.respondWith((async () => {
      const cache = await caches.open(CACHE_NAME)
      try {
        const fresh = await fetch(req)
        cache.put(req, fresh.clone())
        return fresh
      } catch {
        return (await cache.match(req)) || new Response('', { status: 504 })
      }
    })())
    return
  }

  
  event.respondWith(caches.match(req).then(r => r || fetch(req)))
})

self.addEventListener('push', (event) => {
  let data = { title: 'New', body: '' }
  try {
    data = event.data?.json() ?? data
  } catch {
    data.body = event.data?.text() ?? ''
  }

  // event.waitUntil(
  //   self.registration.showNotification(data.title, {
  //     body: data.body ?? '',
  //     icon: data.icon,
  //     badge: data.badge,
  //     image: data.image,
  //     url: data.url,
  //   })
  // )
  event.waitUntil((async () => {
    const clients = await self.clients.matchAll({ type: 'window', includeUncontrolled: true })
    clients.forEach(c => c.postMessage(data))

    await self.registration.showNotification(data.title, {
      body: data.body ?? '',
      icon: data.icon || '/icons/icon-192.png',
      badge: data.badge || '/icons/icon-192.png',
      image: data.image,
      data: { url: data.url || '/' }, // <-- اینجا ذخیره میشه
    })
  })())
})

self.addEventListener('notificationclick', (event) => {
  event.notification.close()
  const url = event.notification.data?.url || '/'
  event.waitUntil(clients.openWindow(url))
})
