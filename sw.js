/* PCM Pro — service worker (app instalável / offline) */
const CACHE = 'pcm-pro-v196-20261231-equipamentos-centro-custo';
const APP_SHELL = [
  './',
  './index.html',
  './style.css?v=20261231v196-equipamentos-centro-custo',
  './script.js?v=20261231v196-equipamentos-centro-custo',
  './pwa.js?v=20261231v196-equipamentos-centro-custo',
  './manifest.webmanifest',
  './icon-192.png',
  './icon-512.png',
  './icon-maskable-512.png',
  './apple-touch-icon.png'
];

// Bibliotecas de CDN usadas pela página: guardadas já na instalação para o
// app abrir completo offline mesmo depois de um único acesso com internet.
// É "best effort": se uma CDN falhar, a instalação do app não é bloqueada.
const CDN_ASSETS = [
  'https://cdn.jsdelivr.net/npm/chart.js@4.4.0/dist/chart.umd.min.js',
  'https://unpkg.com/jspdf@2.5.1/dist/jspdf.umd.min.js',
  'https://unpkg.com/jspdf-autotable@3.8.3/dist/jspdf.plugin.autotable.min.js',
  'https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/css/bootstrap.min.css',
  'https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.0/css/all.min.css',
  'https://cdn.jsdelivr.net/npm/xlsx-js-style@1.2.0/dist/xlsx.bundle.js',
  'https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.0/webfonts/fa-solid-900.woff2',
  'https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.0/webfonts/fa-regular-400.woff2',
  'https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.0/webfonts/fa-brands-400.woff2'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE)
      .then((cache) => cache.addAll(APP_SHELL.map((url) => new Request(url, { cache: 'reload' })))
        .then(() => Promise.allSettled(CDN_ASSETS.map((url) => cache.add(url)))))
      // Sem skipWaiting aqui: a nova versão espera o usuário tocar em Atualizar.
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((key) => key !== CACHE).map((key) => caches.delete(key))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('message', (event) => {
  if (!event.data) return;
  if (event.data.type === 'SKIP_WAITING') self.skipWaiting();
  // A página pergunta a versão para o aviso de nova versão ser por
  // versão: fechado/atualizado, o aviso daquela versão não volta.
  if (event.data.type === 'GET_VERSION' && event.ports && event.ports[0]) {
    event.ports[0].postMessage({ type: 'VERSION', version: CACHE });
  }
});

async function networkFirst(request) {
  const cache = await caches.open(CACHE);
  try {
    const response = await fetch(request);
    if (response && response.ok) cache.put(request, response.clone());
    return response;
  } catch (error) {
    const cached = await cache.match(request, { ignoreSearch: true }) ||
      await cache.match('./index.html') ||
      await cache.match('./');
    if (cached) return cached;
    throw error;
  }
}

async function staleWhileRevalidate(request) {
  const cache = await caches.open(CACHE);
  const cached = await cache.match(request);
  const network = fetch(request)
    .then((response) => {
      if (response && (response.ok || response.type === 'opaque')) {
        cache.put(request, response.clone());
      }
      return response;
    })
    .catch(() => null);
  return cached || network.then((response) => {
    if (response) return response;
    throw new Error('Sem conexão e sem cópia em cache.');
  });
}

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  if (url.protocol !== 'http:' && url.protocol !== 'https:') return;

  // Páginas: busca a versão nova primeiro; sem internet, abre a cópia salva.
  if (request.mode === 'navigate') {
    event.respondWith(networkFirst(request));
    return;
  }

  // Arquivos do app e bibliotecas de CDN: usa a cópia salva e atualiza em segundo plano.
  event.respondWith(staleWhileRevalidate(request));
});
