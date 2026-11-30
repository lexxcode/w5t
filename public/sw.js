const cacheName = 'w5t'
const appShellUrl = new URL('./', self.location).href
const buildAssetsUrl = new URL('./assets/', self.location).href
const linkedPathPattern = /(?:src|href)="([^"#]+)"/g

const readLinkedUrls = (html) => [...html.matchAll(linkedPathPattern)]
    .map(([, path]) => new URL(path, appShellUrl))
    .filter((url) => url.origin === self.location.origin)
    .map((url) => url.href)

const storeAppShell = async (response) => {
    const cache = await caches.open(cacheName)
    const html = await response.clone().text()
    const linkedUrls = readLinkedUrls(html)
    await cache.put(appShellUrl, response)
    const cachedRequests = await cache.keys()
    const cachedUrls = cachedRequests.map((request) => request.url)
    const isOutdatedBuildAsset = (url) => url.startsWith(buildAssetsUrl) && !linkedUrls.includes(url)
    await Promise.all(cachedUrls.filter(isOutdatedBuildAsset).map((url) => cache.delete(url)))
    await cache.addAll(linkedUrls.filter((url) => !cachedUrls.includes(url)))
}

const fetchAppShell = async () => {
    const response = await fetch(appShellUrl, { cache: 'no-store' })
    if (!response.ok) {
        throw new Error(`App page answered ${response.status}`)
    }
    return response
}

const openPage = async () => {
    try {
        const response = await fetchAppShell()
        await storeAppShell(response.clone())
        return response
    } catch (error) {
        const cachedResponse = await caches.match(appShellUrl)
        if (cachedResponse) {
            return cachedResponse
        }
        throw error
    }
}

const openFile = async (request) => {
    const cachedResponse = await caches.match(request)
    if (cachedResponse) {
        return cachedResponse
    }
    const response = await fetch(request)
    if (response.ok) {
        const cache = await caches.open(cacheName)
        await cache.put(request, response.clone())
    }
    return response
}

const removeOldCaches = async () => {
    const cacheNames = await caches.keys()
    await Promise.all(cacheNames.filter((name) => name !== cacheName).map((name) => caches.delete(name)))
}

self.addEventListener('install', (event) => {
    event.waitUntil(fetchAppShell().then(storeAppShell).then(() => self.skipWaiting()))
})

self.addEventListener('activate', (event) => {
    event.waitUntil(removeOldCaches().then(() => self.clients.claim()))
})

self.addEventListener('fetch', (event) => {
    const { request } = event
    if (request.method !== 'GET' || new URL(request.url).origin !== self.location.origin) {
        return
    }
    event.respondWith(request.mode === 'navigate' ? openPage() : openFile(request))
})
