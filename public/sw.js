const CACHE_NAME = 'lizhi-offline-__BUILD_VERSION__';
const CORE_URLS = ['./', './index.html', './manifest.webmanifest', './icon.svg'];
const PRECACHE_ASSETS = /* __PRECACHE_ASSETS__ */ [];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then((cache) => cache.addAll(CORE_URLS))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      const keys = await caches.keys();
      await Promise.all(
        keys
          .filter((key) => key !== CACHE_NAME)
          .map((oldKey) => caches.delete(oldKey)),
      );
      await self.clients.claim();

      // 激活后在后台静默预缓存工作台、反诈专题与文书模板分包（单条失败不影响激活与运行）
      if (Array.isArray(PRECACHE_ASSETS) && PRECACHE_ASSETS.length > 0) {
        const cache = await caches.open(CACHE_NAME);
        await Promise.allSettled(
          PRECACHE_ASSETS.map(async (assetUrl) => {
            const hit = await cache.match(assetUrl);
            if (hit) return;
            const res = await fetch(assetUrl);
            if (res.ok) {
              await cache.put(assetUrl, res.clone());
            }
          }),
        );
      }
    })(),
  );
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  // 页面导航：网络优先，离线或弱网自动回落本地缓存，保证最新部署及时生效且断网秒开
  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request)
        .then((response) => {
          if (response.ok) {
            const copy = response.clone();
            caches.open(CACHE_NAME).then((cache) => {
              cache.put('./', copy.clone());
              cache.put('./index.html', copy);
            });
          }
          return response;
        })
        .catch(() =>
          caches
            .match(request)
            .then(
              (cached) =>
                cached || caches.match('./') || caches.match('./index.html'),
            ),
        ),
    );
    return;
  }

  // 带内容哈希的构建静态资源（./assets/*）：缓存优先，二次访问零网络等待
  if (url.pathname.includes('/assets/')) {
    event.respondWith(
      caches.match(request).then(
        (cached) =>
          cached ||
          fetch(request).then((response) => {
            if (response.ok) {
              const copy = response.clone();
              caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
            }
            return response;
          }),
      ),
    );
    return;
  }

  // 其余同源静态资源：Stale-While-Revalidate
  event.respondWith(
    caches.match(request).then((cached) => {
      const networkFetch = fetch(request)
        .then((response) => {
          if (response.ok) {
            const copy = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
          }
          return response;
        })
        .catch(() => cached);
      return cached || networkFetch;
    }),
  );
});
