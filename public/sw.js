const CACHE = 'virtual-art-v5';

const BASE = [
  '/',
  '/manifest.webmanifest',
  '/icono-192.png',
  '/icono-512.png',
  '/privacidad.html'
];

// Instalar Service Worker
self.addEventListener('install', (e) => {
  e.waitUntil(guardarBase());
});

// Guardar archivos principales
async function guardarBase() {

  const cache = await caches.open(CACHE);

  await cache.addAll(BASE);

  const respuesta = await cache.match('/');

  const html = await respuesta.text();

  const archivos =
    html.match(/\/assets\/[^"'\s<>]+/g) ?? [];

  await cache.addAll([...new Set(archivos)]);
}

// Eliminar versiones anteriores
self.addEventListener('activate', (e) => {

  e.waitUntil((async () => {

    const nombres = await caches.keys();

    await Promise.all(
      nombres
        .filter(n =>
          n.startsWith('virtual-art-') &&
          n !== CACHE
        )
        .map(n => caches.delete(n))
    );

    await self.clients.claim();

  })());
});

// Interceptar peticiones
self.addEventListener('fetch', (e) => {

  const peticion = e.request;

  if (peticion.method !== 'GET') return;

  const url = new URL(peticion.url);

  // No almacenar autenticación, IA, pagos ni compras
if (
  url.pathname.includes('/auth/') ||
  url.pathname.includes('/functions/') ||
  url.pathname.includes('modulo-pago') ||
  url.pathname === '/rest/v1/compras' ||
  url.pathname.startsWith('/rest/v1/rpc/') ||
  peticion.cache === 'no-store'
) {
  return;
}

  // Archivos de la aplicación
  if (url.origin === self.location.origin) {

    if (peticion.mode === 'navigate') {

      e.respondWith(
        primeroRed(peticion, url.pathname)
      );

      return;
    }

    if (
      url.pathname.startsWith('/assets/') ||
      BASE.includes(url.pathname)
    ) {

      e.respondWith(primeroCache(peticion));

      return;
    }
  }

  // Imágenes públicas de Supabase Storage
  if (
    imagenPublica(url) &&
    peticion.destination === 'image'
  ) {

    e.respondWith(guardarImagen(peticion));

    return;
  }

  // Consultas públicas
  if (consultaPublica(url)) {

    e.respondWith(
      primeroRed(peticion, url.href)
    );
  }
});

// Identificar Supabase
function esSupabase(url) {

  return (
    url.protocol === 'https:' &&
    url.hostname.endsWith('.supabase.co')
  );
}

// Identificar imágenes públicas
function imagenPublica(url) {

  return (
    esSupabase(url) &&
    url.pathname.startsWith(
      '/storage/v1/object/public/proyectos/'
    )
  );
}

// Identificar consultas públicas
function consultaPublica(url) {

  if (
    !esSupabase(url) ||
    url.searchParams.has('operacion_id')
  ) {
    return false;
  }

  const columnas =
    url.searchParams.get('select');

  if (!columnas) return false;

  if (url.pathname === '/rest/v1/dinamicas') {

    return columnas === 'id,nombre';
  }

  if (url.pathname === '/rest/v1/proyectos') {

    return (
      columnas.includes('titulo') &&
      columnas.includes('tipo_arte') &&
      columnas.includes('dinamicas') &&
      !url.searchParams.has('usuario_id')
    );
  }

  return false;
}

// Guardar imágenes para consultar offline
async function guardarImagen(peticion) {

  const cache = await caches.open(CACHE);

  try {

    const respuesta = await fetch(peticion);

    if (
      respuesta.ok ||
      respuesta.type === 'opaque'
    ) {

      try {

        await cache.put(
          peticion,
          respuesta.clone()
        );

      } catch (error) {

        console.warn(
          'No se pudo guardar imagen:',
          error
        );
      }
    }

    return respuesta;

  } catch {

    return (
      await cache.match(peticion)
    ) ?? Response.error();
  }
}

// Estrategia Cache First
async function primeroCache(peticion) {

  const cache = await caches.open(CACHE);

  return (
    await cache.match(peticion)
  ) ?? traerYGuardar(peticion, peticion);
}

// Estrategia Network First
async function primeroRed(peticion, clave) {

  try {

    return await traerYGuardar(
      peticion,
      clave
    );

  } catch {

    const cache = await caches.open(CACHE);

    const guardada = await cache.match(clave);

    if (!guardada) {

      return Response.error();
    }

    const cabeceras =
      new Headers(guardada.headers);

    cabeceras.set(
      'X-Desde-Cache',
      'true'
    );

    return new Response(guardada.body, {

      status: guardada.status,

      statusText: guardada.statusText,

      headers: cabeceras
    });
  }
}

// Obtener respuesta y guardar una copia
async function traerYGuardar(peticion, clave) {

  const respuesta = await fetch(peticion);

  if (respuesta.ok) {

    try {

      const cache = await caches.open(CACHE);

      const copia = respuesta.clone();

      const cabeceras =
        new Headers(copia.headers);

      cabeceras.set(
        'X-Fecha-Cache',
        new Date().toISOString()
      );

      await cache.put(
        clave,

        new Response(copia.body, {

          status: copia.status,

          statusText: copia.statusText,

          headers: cabeceras
        })
      );

    } catch (error) {

      console.warn(
        'No se pudo actualizar la caché:',
        error
      );
    }
  }

  return respuesta;
}