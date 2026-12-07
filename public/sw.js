
const CACHE = "virtual-art-v3";

const BASE = [
  "/",
  "/manifest.webmanifest",
  "/icono-192.png",
  "/icono-512.png",
  "/privacidad.html"
];

// Instalar Service Worker
self.addEventListener("install", (e) => {
  e.waitUntil(guardarBase());
});

// Guardar los archivos principales
async function guardarBase() {
  const cache = await caches.open(CACHE);

  await cache.addAll(BASE);

  const respuesta = await cache.match("/");

  const html = await respuesta.text();

  // Los nombres de los assets cambian en cada build.
  const archivos = html.match(/\/assets\/[^"'\s<>]+/g) ?? [];

  await cache.addAll([...new Set(archivos)]);
}

// Eliminar versiones anteriores de la caché
self.addEventListener("activate", (e) => {

  e.waitUntil(
    (async () => {

      const nombres = await caches.keys();

      await Promise.all(
        nombres
          .filter((n) =>
            n.startsWith("virtual-art-") && n !== CACHE
          )
          .map((n) => caches.delete(n))
      );

      await self.clients.claim();

    })()
  );
});

// Interceptar peticiones permitidas
self.addEventListener("fetch", (e) => {

  const peticion = e.request;

  // Las escrituras siempre utilizan la red.
  if (peticion.method !== "GET") return;

  const url = new URL(peticion.url);

  // No almacenar autenticación, IA ni pagos.
  if (
    url.pathname.includes("/auth/") ||
    url.pathname.includes("/functions/") ||
    url.pathname.includes("modulo-pago")
  ) {
    return;
  }

  // Archivos de la propia aplicación
  if (url.origin === self.location.origin) {

    if (peticion.mode === "navigate") {

      e.respondWith(
        primeroRed(
          peticion,
          url.pathname === "/" ? "/" : url.pathname
        )
      );

      return;
    }

    if (
      url.pathname.startsWith("/assets/") ||
      BASE.includes(url.pathname)
    ) {

      e.respondWith(primeroCache(peticion));

      return;
    }
  }

  // Consultas públicas de Supabase
  if (consultaPublica(url)) {

    // Usar únicamente la URL como clave de caché.
    // No almacenar las cabeceras de autenticación.
    e.respondWith(
      primeroRed(peticion, url.href)
    );
  }
});

// Identificar las consultas públicas permitidas
function consultaPublica(url) {

  if (
    url.protocol !== "https:" ||
    !url.hostname.endsWith(".supabase.co")
  ) {
    return false;
  }

  // Las comprobaciones de sincronización deben ir a la red.
  if (url.searchParams.has("operacion_id")) {
    return false;
  }

  const columnas = url.searchParams.get("select");

  if (!columnas) return false;

  // Consultas de dinámicas artísticas
  if (url.pathname === "/rest/v1/dinamicas") {

    return columnas === "id,nombre";
  }

  // Consultas públicas del listado y detalle
  if (url.pathname === "/rest/v1/proyectos") {

    return (
      columnas.includes("titulo") &&
      columnas.includes("tipo_arte") &&
      columnas.includes("dinamicas") &&
      !url.searchParams.has("usuario_id")
    );
  }

  return false;
}

// Estrategia Cache First
async function primeroCache(peticion) {

  const cache = await caches.open(CACHE);

  const guardada = await cache.match(peticion);

  return guardada ??
    traerYGuardar(peticion, peticion);
}

// Estrategia Network First
async function primeroRed(peticion, clave) {

  try {

    return await traerYGuardar(peticion, clave);

  } catch {

    const cache = await caches.open(CACHE);

    const guardada = await cache.match(clave);

    if (!guardada) {

      return Response.error();
    }

    const cabeceras = new Headers(guardada.headers);

    // Identificar la respuesta almacenada.
    cabeceras.set("X-Desde-Cache", "true");

    return new Response(guardada.body, {
      status: guardada.status,
      statusText: guardada.statusText,
      headers: cabeceras
    });
  }
}

// Obtener respuesta de la red y guardar una copia
async function traerYGuardar(peticion, clave) {

  const respuesta = await fetch(peticion);

  if (respuesta.ok) {

    try {

      const cache = await caches.open(CACHE);

      const copia = respuesta.clone();

      const cabeceras = new Headers(copia.headers);

      // Guardar fecha y hora real de la copia.
      cabeceras.set(
        "X-Fecha-Cache",
        new Date().toISOString()
      );

      const respuestaGuardada = new Response(copia.body, {
        status: copia.status,
        statusText: copia.statusText,
        headers: cabeceras
      });

      await cache.put(clave, respuestaGuardada);

    } catch (error) {

      console.warn(
        "No se pudo actualizar la caché:",
        error
      );
    }
  }

  return respuesta;
}
