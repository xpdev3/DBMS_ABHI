/* DBMS Universe offline shell. The build writes precache-manifest.json. */
const CACHE_PREFIX = 'dbms-universe-';
const CACHE_NAME = `${CACHE_PREFIX}__PRECACHE_VERSION__`;
const MANIFEST_URL = '/precache-manifest.json';

function urlVariants(pathname) {
  const variants = new Set([pathname]);
  const clean = pathname.length > 1 ? pathname.replace(/\/+$/, '') : pathname;
  // Astro emits directory index.html files. Precache stores the public
  // directory URL only; normalize direct index.html navigation to that same
  // entry instead of requiring a duplicate cached response.
  const directory = clean === '/index.html'
    ? '/'
    : clean.endsWith('/index.html')
      ? clean.slice(0, -'index.html'.length)
      : clean;
  if (directory === '/') {
    variants.add('/');
    variants.add('/index.html');
  } else if (directory.endsWith('/')) {
    variants.add(directory);
    variants.add(`${directory}index.html`);
  } else {
    variants.add(directory || '/');
    variants.add(`${directory}/`);
    variants.add(`${directory}/index.html`);
    variants.add(`${directory}.html`);
  }
  return [...variants];
}

async function cachedNavigation(request) {
  const cache = await caches.open(CACHE_NAME);
  const url = new URL(request.url);
  for (const variant of urlVariants(url.pathname)) {
    const match = await cache.match(variant, { ignoreSearch: true });
    if (match) return match;
  }
  return cache.match('/');
}

async function networkFirstNavigation(request) {
  const cache = await caches.open(CACHE_NAME);
  try {
    const response = await fetch(request);
    if (response.ok && response.type === 'basic') await cache.put(request, response.clone());
    return response;
  } catch (error) {
    const cached = await cachedNavigation(request);
    if (cached) return cached;
    throw error;
  }
}

async function cacheFirstAsset(request) {
  const cache = await caches.open(CACHE_NAME);
  const cached = await cache.match(request, { ignoreSearch: true });
  if (cached) return cached;
  const response = await fetch(request);
  if (response.ok && response.type === 'basic') await cache.put(request, response.clone());
  return response;
}

self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    const response = await fetch(MANIFEST_URL, { cache: 'no-store' });
    if (!response.ok) throw new Error(`Offline manifest unavailable (${response.status}).`);
    const manifest = await response.json();
    const cache = await caches.open(CACHE_NAME);
    // A single failed required asset should fail installation rather than
    // silently promising an incomplete offline curriculum.
    await cache.addAll(manifest.files);
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const names = await caches.keys();
    await Promise.all(names.filter((name) => name.startsWith(CACHE_PREFIX) && name !== CACHE_NAME).map((name) => caches.delete(name)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', (event) => {
  const request = event.request;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  if (request.mode === 'navigate') {
    event.respondWith(networkFirstNavigation(request));
    return;
  }
  if (url.pathname.startsWith('/_astro/') || url.pathname.startsWith('/sql/') || url.pathname.startsWith('/datasets/') || url.pathname.startsWith('/images/') || url.pathname.startsWith('/icons/') || url.pathname === '/manifest.webmanifest') {
    event.respondWith(cacheFirstAsset(request));
  }
});

self.addEventListener('message', (event) => {
  if (event.data?.type === 'SKIP_WAITING') void self.skipWaiting();
  if (event.data?.type === 'CACHE_STATUS') {
    void caches.open(CACHE_NAME).then((cache) => cache.keys()).then((keys) => {
      event.source?.postMessage({ type: 'CACHE_STATUS', count: keys.length, cache: CACHE_NAME });
    });
  }
});
