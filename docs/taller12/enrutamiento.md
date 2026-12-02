
# Semana 12 — Enrutamiento de Virtual Art

## Objetivo

Organizar Virtual Art en pantallas independientes mediante un enrutador basado en el hash de la URL, evitando mostrar todos los componentes en una sola pantalla.

## Implementación

Se utilizó location.hash para identificar la ruta actual, $state para mantenerla como estado reactivo y $derived para obtener el identificador del proyecto seleccionado.

El evento hashchange permite detectar los cambios de dirección y mostrar el componente correspondiente sin recargar toda la aplicación.

## Rutas implementadas

| Ruta | Pantalla |
| --- | --- |
| #/ | Listado de proyectos artísticos |
| #/proyectos/:id | Detalle de un proyecto |
| #/crear | Formulario de registro |
| Ruta incorrecta | Página no encontrada |

## Archivos modificados

- src/App.svelte
- src/components/Encabezado.svelte

Se reutilizaron los componentes existentes y el estado compartido desarrollado anteriormente.

## Decisión de diseño

Se decidió utilizar un enrutador basado en hash porque permite navegar entre pantallas sin solicitar otro documento HTML al servidor.

Esta solución es compatible con alojamientos estáticos y con el funcionamiento sin conexión mediante el service worker de la semana 13.

No se instalaron bibliotecas adicionales.

## Pruebas realizadas

| Prueba | Resultado |
| --- | --- |
| Abrir listado principal | Correcto |
| Abrir detalle de un proyecto | Correcto |
| Recargar el detalle | Correcto |
| Volver al listado | Correcto |
| Navegar hacia atrás y adelante | Correcto |
| Abrir formulario de registro | Correcto |
| Ingresar una ruta incorrecta | Correcto |
| Consultar listado sin conexión | Correcto |
| Consultar detalle previamente almacenado | Correcto |
| Recargar detalle sin conexión | Correcto |
| Recuperar la conexión | Correcto |

## Comprobaciones técnicas

- npm run check: correcto.
- npm run build: correcto.
- npm run dev: correcto.
- npm run preview: correcto.

## Conclusión

Virtual Art cuenta con pantallas independientes que pueden abrirse mediante su URL.

El enrutamiento permite mejorar la organización de la aplicación sin perder las funcionalidades de persistencia, sesión, estado compartido y almacenamiento en caché implementadas anteriormente.
