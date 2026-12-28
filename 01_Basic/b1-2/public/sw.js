// 연결이 없어도 앱 화면이 열리도록 index.html과 그 안에서 부르는 파일을 보관한다.
// 북마크 자료는 여기서 다루지 않는다. Firestore가 따로 보관한다.
const CACHE = 'galpi-shell-v1'
const SHELL = '/index.html'
const EXTRAS = ['/manifest.webmanifest', '/icon-192.png']

async function refreshShell() {
  // 주소에 붙은 공유 내용이 서버로 가지 않도록 항상 쿼리 없는 주소를 요청한다.
  const response = await fetch(SHELL, { cache: 'no-cache' })
  const type = response.headers.get('Content-Type') ?? ''
  if (!response.ok || !type.includes('text/html')) return response

  const html = await response.clone().text()
  const assets = [...html.matchAll(/(?:src|href)="(\/assets\/[^"]+)"/g)].map((match) => match[1])
  const cache = await caches.open(CACHE)
  const missing = []
  for (const asset of assets) {
    if (!(await cache.match(asset))) missing.push(asset)
  }
  // 화면 파일을 모두 받은 뒤에 index.html을 바꿔야 둘의 버전이 어긋나지 않는다.
  await cache.addAll(missing)
  await cache.put(SHELL, response.clone())
  return response
}

self.addEventListener('install', (event) => {
  event.waitUntil(
    refreshShell()
      .then(() => caches.open(CACHE))
      .then((cache) => cache.addAll(EXTRAS))
      .then(() => self.skipWaiting()),
  )
})

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((key) => key !== CACHE).map((key) => caches.delete(key))))
      .then(() => self.clients.claim()),
  )
})

async function openShell(refresh) {
  const cached = await caches.match(SHELL)
  if (!cached) return refresh
  const timeout = new Promise((resolve) => setTimeout(() => resolve(cached), 3000))
  return Promise.race([refresh.catch(() => cached), timeout])
}

self.addEventListener('fetch', (event) => {
  const { request } = event
  const url = new URL(request.url)
  if (request.method !== 'GET' || url.origin !== self.location.origin) return
  if (url.pathname.startsWith('/__/')) return

  if (request.mode === 'navigate') {
    const refresh = refreshShell()
    event.waitUntil(refresh.catch(() => {}))
    event.respondWith(openShell(refresh))
    return
  }
  if (url.pathname.startsWith('/assets/') || EXTRAS.includes(url.pathname)) {
    event.respondWith(caches.match(request).then((cached) => cached ?? fetch(request)))
  }
})
