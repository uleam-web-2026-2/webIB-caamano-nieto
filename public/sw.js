const CACHE = "virtual-art-v2";

const BASE = [
  "/",
  "/manifest.webmanifest",
  "/icono-192.png",
  "/icono-512.png"
];

self.addEventListener("install", (e) => {
  e.waitUntil(guardarBase());
});

async function guardarBase() {
  const cache = await caches.open(CACHE);

  await cache.addAll(BASE);

  // Los nombres de /assets/ cambian en cada build.
  const html = await (await cache.match("/")).text();

  await cache.addAll(
    html.match(/\/assets\/[^"]+/g) ?? []
  );
}

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys().then((nombres) =>
      Promise.all(
        nombres
          .filter((n) =>
            n.startsWith("virtual-art-") && n !== CACHE
          )
          .map((n) => caches.delete(n))
      )
    )
  );
});

self.addEventListener("fetch", (e) => {
  // Las escrituras se realizan directamente en la red.
  if (e.request.method !== "GET") return;

  const url = new URL(e.request.url);
  if (url.pathname.includes("modulo-pago")) return;

  if (url.pathname.startsWith("/assets/")) {
    e.respondWith(primeroCache(e.request));

  } else {
    e.respondWith(primeroRed(e.request));
  }
});

const igual = { ignoreVary: true };

// Estrategia Cache First
async function primeroCache(peticion) {
  const guardada = await caches.match(peticion, igual);

  return guardada ?? traerYGuardar(peticion);
}

// Estrategia Network First
async function primeroRed(peticion) {
  try {
    return await traerYGuardar(peticion);

  } catch {
    const guardada = await caches.match(peticion, igual);

    if (!guardada) {
      return Response.error();
    }

    const cabeceras = new Headers(guardada.headers);

    // Identificar que la respuesta proviene de la caché.
    cabeceras.set("X-Desde-Cache", "true");

    return new Response(guardada.body, {
      status: guardada.status,
      statusText: guardada.statusText,
      headers: cabeceras
    });
  }
}

// Obtener respuesta de la red y guardar una copia.
async function traerYGuardar(peticion) {
  const respuesta = await fetch(peticion);

  if (respuesta.ok) {
    const cache = await caches.open(CACHE);

    const copia = respuesta.clone();

    const cabeceras = new Headers(copia.headers);

    // Guardar la fecha y hora real de la copia.
    cabeceras.set(
      "X-Fecha-Cache",
      new Date().toISOString()
    );

    const respuestaGuardada = new Response(copia.body, {
      status: copia.status,
      statusText: copia.statusText,
      headers: cabeceras
    });

    await cache.put(peticion, respuestaGuardada);
  }

  return respuesta;
}