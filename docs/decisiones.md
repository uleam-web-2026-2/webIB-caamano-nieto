# Decisiones — Semana 3

## Decisión 1: Entidad principal

- *Decisión:* Utilizar Proyecto artístico como entidad principal del listado.
- *Consecuencia:* Los artistas podrán identificar sus proyectos y consultar su estado desde una misma pantalla.

## Decisión 2: Estados del proyecto

- *Decisión:* Establecer tres estados: Borrador, Publicado y Finalizado.
- *Consecuencia:* El usuario podrá reconocer en qué etapa se encuentra cada proyecto sin depender únicamente de colores.

## Decisión 3: Organización del listado

- *Decisión:* Utilizar una tabla HTML con las columnas Proyecto, Tipo de arte, Dinámica, Estado y Acción.
- *Consecuencia:* La información estará organizada y podrá comprenderse incluso cuando se desactiven los estilos CSS.

## Decisión 4: Rol principal

- *Decisión:* Diseñar el listado desde la perspectiva del Artista.
- *Consecuencia:* La pantalla responderá a la pregunta: ¿Cuáles son mis proyectos artísticos y en qué estado se encuentran?



## Semana 13 instalar y abrir sin señal

### D1 Qué se guarda al instalar

* **Lista `BASE` en `virtual-art-v1`:** Contiene `["/", "/manifest.webmanifest", "/icono-192.png", "/icono-512.png"]`. `/` guarda el HTML principal (`index.html`) desde donde arranca el enrutador con `#` de Virtual Art; `/manifest.webmanifest` guarda la configuración de instalación de la PWA; y `/icono-192.png` junto con `/icono-512.png` aseguran que los íconos de la aplicación estén disponibles sin conexión.
* **Por qué `/assets/` no está escrito en la lista:** Al ejecutar `npm run build` con Vite, los archivos compilados de JavaScript y CSS dentro de `dist/assets/` reciben hashes aleatorios en sus nombres (por ejemplo, `index-BYTWia_b.js` e `index-BO7XKkZo.css`) que cambian en cada compilación. Por eso `guardarBase()` lee el HTML recién guardado y extrae dinámicamente las rutas `/assets/...` con una expresión regular.
* **Qué no guardamos al instalar y por qué:** No guardamos los datos de las tablas `proyectos` ni `dinamicas` de Supabase ni los registros de autenticación. Esos datos cambian dinámicamente según el usuario que inicie sesión y se van cacheando bajo demanda cuando el usuario navega con red.

### D2 Primero la caché o primero la red

| Petición | Estrategia | Por qué |
| --- | --- | --- |
| `/assets/...` | Primero la caché (`primeroCache`) | Vite genera nombres con hash único cada vez que cambia el código compilado. Si el archivo cambia, cambia su URL, por lo que servirlo directo desde `virtual-art-v1` es instantáneo y nunca entrega código desactualizado. |
| `/` (la página) | Primero la red (`primeroRed`) | Si usamos primero la caché en el HTML principal, Virtual Art quedaría congelado en una versión vieja y nunca pediría el nuevo HTML con los hashes actualizados de `/assets/`. Con primero la red, siempre obtiene la última versión si hay señal y usa la copia solo sin conexión. |
| Lecturas de Supabase (`GET` a `proyectos` y `dinamicas`) | Primero la red (`primeroRed`) | Los proyectos artísticos y sus estados deben mostrarse lo más actualizados posible cuando hay internet. Solo si `fetch` falla por falta de señal se responde con la última copia guardada en `virtual-art-v1`. |
| Escrituras (`POST` / `PATCH` al registrar o editar proyectos) | Solo red (el SW no las intercepta) | Crear o modificar un proyecto artístico requiere confirmación real en Supabase; devolver una copia guardada engañaría al usuario haciéndole creer que su obra se guardó cuando en realidad no llegó al servidor. |

### D3 Lo que ve el usuario sin red

* **Con una sola visita, ¿qué ve sin red? ¿Por qué?** Ve la estructura visual de Virtual Art (barra superior, títulos y el botón *Reintentar*), pero en lugar de la tabla aparece `"No se pudieron cargar los proyectos."`. Esto pasa porque en la primera visita el service worker apenas se está instalando (`install` guarda el cascarón base), pero aún no controla la pestaña, así que las peticiones `GET` a `proyectos` y `dinamicas` no pasaron por `fetch`.
* **¿Qué pasa si intenta escribir sin red? ¿Por qué está bien esta semana?** Al llenar `#formulario` y pulsar *Registrar proyecto*, aparece `"Ocurrió un error al guardar el proyecto."`. Está bien esta semana porque la regla de arquitectura es escribir primero en la fuente (Supabase) y las escrituras no se cachean; guardar acciones offline en IndexedDB para sincronizarlas después corresponde a la semana 14.
* **Cierren sesión, corten la red y recarguen. ¿Qué se ve? ¿Por qué?** Aunque el botón superior vuelve a mostrar *Iniciar sesión*, la tabla de *Mis proyectos artísticos* sigue mostrando los datos guardados en caché (`Atardecer en Manta`, `Naturaleza urbana`, etc.). Esto ocurre porque `public/sw.js` guarda las respuestas HTTP en `virtual-art-v1` indexadas por la URL de la petición `GET` (`proyectos?select=...`), independientemente de si la sesión en `localStorage` se cerró después.
* **¿Qué pasaría en una computadora compartida?** Si un artista consulta sus proyectos privados en una computadora compartida y cierra sesión, otra persona que abra Virtual Art en ese navegador sin internet (o inspeccione `Almacenamiento en caché` en DevTools) podría ver los datos privados de los proyectos que quedaron guardados en `virtual-art-v1`. Para mitigarlo en producción, al cerrar sesión debería borrarse también la caché de datos o separarse por usuario.
## Semana 10: Dónde vive cada cosa

| Dato | Dónde vive | Clave / Ubicación | Motivo de la decisión |
| :--- | :--- | :--- | :--- |
| Proyectos y estados | Base de datos (Supabase) | Tabla `proyectos` | Es la fuente de verdad compartida; siempre se escribe primero aquí mediante `PATCH` antes de actualizar la vista. |
| Sesión de usuario | `localStorage` | `virtualart.sesion` | Permite que el token JWT y el correo sobrevivan al recargar la página o cerrar la pestaña hasta que el usuario cierre sesión o el token expire (`401`). |
| Filtro del listado | `localStorage` | `virtualart.filtro` | Guarda la preferencia de visualización del usuario entre recargas, validando siempre que el valor leído sea un estado permitido. |
| Borrador del formulario | `sessionStorage` | `virtualart.borrador` | Protege el trabajo en curso si la pestaña se recarga por accidente, pero se aísla a la sesión de esa pestaña y se limpia al guardar o descartar. |

### Control de concurrencia («La copia vieja»)
Para evitar que una pestaña desactualizada sobrescriba cambios realizados en otra sesión simultánea, las peticiones `PATCH` incluyen tanto el identificador como el estado actual conocido por el cliente (`?id=eq.{id}&estado=eq.{estadoActual}`) junto con la cabecera `Prefer: return=representation`. Si otro cliente ya modificó el registro, Supabase devuelve `0` filas (`[]`), la interfaz bloquea la mutación local, notifica al usuario y recarga el estado real desde el servidor.
