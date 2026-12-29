// =====================================================================
//  Service worker · Ruteo Mayorista TM2
//  Objetivo: que la app ABRA COMPLETA sin internet y que nunca muestre
//  una copia vieja (siempre trae lo último cuando hay señal).
//
//  Cómo funciona:
//   · Al instalar, guarda toda la app (HTML, JS, CSS, imágenes, íconos).
//   · La app (archivos de código/estilo): caché primero → abre al toque,
//     incluso sin señal, y se actualiza sola por detrás.
//   · Los datos (carpeta datos/, API de GitHub, planilla, Drive): red
//     primero → si hay señal trae lo último; si no, usa lo último que
//     quedó guardado (así diciembre no desaparece con señal floja).
// =====================================================================
const C = 'tm2-v2';

// --- Instalar: precachear la cáscara de la app leyéndola de index.html ---
self.addEventListener('install', e => {
  e.waitUntil((async () => {
    const c = await caches.open(C);
    try {
      await c.add('./').catch(() => {});
      const resp = await fetch('index.html', { cache: 'reload' });
      if (resp && resp.ok) {
        await c.put('index.html', resp.clone());
        const html = await resp.text();
        // todos los src/href locales (config.js, app/*.js, estilos, íconos…)
        const urls = [...html.matchAll(/(?:src|href)\s*=\s*"([^"]+)"/g)]
          .map(m => m[1])
          .filter(u => u && !/^https?:|^data:|^mailto:/i.test(u));
        await Promise.all([...new Set(urls)].map(u => c.add(u).catch(() => {})));
      }
    } catch (_) {}
    await self.skipWaiting();
  })());
});

// --- Activar: borrar cachés viejas y tomar control ---
self.addEventListener('activate', e => {
  e.waitUntil((async () => {
    const ks = await caches.keys();
    await Promise.all(ks.filter(k => k !== C).map(k => caches.delete(k)));
    await self.clients.claim();
  })());
});

// --- Pedidos ---
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const u = new URL(e.request.url);
  const mismo = u.origin === location.origin;
  const esNav = e.request.mode === 'navigate';
  const esDatos = mismo && u.pathname.includes('/datos/');

  // La app (mismo origen, fuera de datos/ y que no sea navegación):
  // caché primero y actualizar por detrás → abre sin señal.
  if (mismo && !esDatos && !esNav) {
    e.respondWith((async () => {
      const cache = await caches.match(e.request, { ignoreSearch: true });
      const red = fetch(e.request).then(r => {
        if (r && r.ok) { const cl = r.clone(); caches.open(C).then(c => c.put(e.request, cl)); }
        return r;
      }).catch(() => null);
      return cache || (await red) || caches.match(e.request, { ignoreSearch: true });
    })());
    return;
  }

  // Datos (datos/, API de GitHub, planilla, Drive) y navegación:
  // red primero; si falla, lo último guardado. Para navegar sin señal,
  // cae a index.html.
  e.respondWith((async () => {
    try {
      const r = await fetch(e.request);
      if (r && (r.ok || r.type === 'opaque')) { const cl = r.clone(); caches.open(C).then(c => c.put(e.request, cl)); }
      return r;
    } catch (_) {
      const cache = await caches.match(e.request, { ignoreSearch: true });
      if (cache) return cache;
      if (esNav) return (await caches.match('index.html')) || (await caches.match('./'));
      return Response.error();
    }
  })());
});
