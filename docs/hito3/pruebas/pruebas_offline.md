# Pruebas de funcionamiento sin conexión

## Objetivo

Comprobar el funcionamiento de Virtual Art sin conexión a internet, utilizando Service Worker, Cache Storage e IndexedDB.

## Tecnologías utilizadas

- Service Worker.
- Cache Storage.
- IndexedDB.
- Svelte 5 y TypeScript.
- Supabase y PostgreSQL.

## Resultados de las pruebas

| N.º | Prueba | Resultado |
|---|---|---|
| 1 | Activación del Service Worker y caché v3 | Aprobado |
| 2 | Consulta de proyectos sin conexión | Aprobado |
| 3 | Registro de proyectos sin conexión | Aprobado |
| 4 | Almacenamiento en IndexedDB | Aprobado |
| 5 | Persistencia después de recargar | Aprobado |
| 6 | Sincronización automática al recuperar internet | Aprobado |
| 7 | Verificación del registro en Supabase | Aprobado |
| 8 | Prevención de duplicados mediante SQL | Aprobado |
| 9 | Separación de operaciones pendientes entre usuarios | Aprobado |

## Resolución de conflictos

Cada operación utiliza un identificador UUID denominado `operacion_id`.

Supabase dispone de un índice único que impide registrar dos veces la misma operación. Si el registro ya existe, se conserva la información del servidor sin sobrescribirla.

## Seguridad

Los proyectos pendientes se asocian al identificador del propietario mediante `usuario_id`.

La sincronización únicamente procesa las operaciones correspondientes al usuario autenticado.

## Restricciones

- Los pagos requieren conexión a internet.
- El asistente de inteligencia artificial requiere conexión.
- La autenticación requiere conexión.
- Las consultas offline dependen de los datos almacenados previamente en caché.
- Los datos pendientes permanecen en el dispositivo hasta su sincronización.

## Comprobaciones técnicas

- `node --check public/sw.js`: correcto.
- `npm run check`: correcto.
- `npm run test -- --run`: correcto.
- `npm run build`: correcto.

## Comprobaciones complementarias pendientes

- Evidenciar la fecha de la copia almacenada del listado.
- Verificar en Supabase el propietario del segundo proyecto de prueba.
- Simular el reenvío de una operación duplicada desde IndexedDB.

## Conclusión

Las nueve pruebas realizadas obtuvieron resultados satisfactorios. Virtual Art permite consultar información almacenada, registrar proyectos sin conexión y sincronizar las operaciones pendientes cuando se recupera internet.