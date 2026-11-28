# Reto – Semana 13: Virtual Art

## Objetivo

Mostrar un aviso cuando el listado de proyectos proviene de una copia almacenada en caché, indicando la fecha y hora original de almacenamiento.

## Implementación

El service worker guarda la fecha y hora de almacenamiento mediante la cabecera X-Fecha-Cache.

Cuando falla la conexión a internet y se recupera una respuesta almacenada, se añade la cabecera X-Desde-Cache.

La aplicación recupera estas cabeceras y comparte la información mediante el estado reactivo de Svelte.

El aviso utiliza role="status" para favorecer la accesibilidad e informar al usuario sobre la procedencia de los datos.

También se actualizó la versión de la caché de virtual-art-v1 a virtual-art-v2.

## Archivos modificados

- public/sw.js
- src/lib/proyectos.ts
- src/stores/proyectos.svelte.ts
- src/App.svelte

## Resultados de las pruebas

| Escenario | Resultado observado |
|---|---|
| Con conexión | Se muestran los proyectos obtenidos de Supabase sin el aviso de caché. |
| Sin conexión | Se muestran los proyectos almacenados junto con el aviso de copia y su fecha y hora de almacenamiento. |
| Recuperación de la conexión | Pendiente de confirmar mediante una última recarga. |

## Evidencias

### Prueba 1: Con conexión

Se observa el listado de proyectos funcionando normalmente, sin mostrar el aviso de copia almacenada.

![Prueba con conexión](capturas/prueba_conexion_1.png)

### Prueba 2: Sin conexión

Se activa la opción Offline desde las herramientas de desarrollador del navegador.

La aplicación muestra los proyectos almacenados en caché junto con el siguiente mensaje:

"Mostrando una copia de los proyectos."

"Datos guardados el 27/11/26, 8:52:57 p. m."

![Prueba sin conexión](capturas/prueba_conexion_2.png)

## Comprobaciones técnicas

- npm run check: 0 errores y 0 advertencias.
- npm run build: compilación correcta.
- npm run preview: funcionamiento correcto.
- Service worker: activado y en ejecución.
- Caché virtual-art-v2: activa.

## Conclusión

Virtual Art permite consultar los proyectos almacenados sin conexión a internet e informa al usuario sobre la fecha y hora de almacenamiento de los datos.

La solución se implementó utilizando el service worker, Cache Storage, cabeceras HTTP personalizadas y el estado reactivo de Svelte.

No se instalaron bibliotecas adicionales.