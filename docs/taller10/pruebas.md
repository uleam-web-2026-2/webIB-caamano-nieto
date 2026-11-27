# Pruebas de persistencia, estado y autenticación — Taller 10

## Caso 1: Cambio de estado autorizado
- **Acción:** Con sesión iniciada (`authenticated`), pulsar *«Pasar a Publicado»* sobre un proyecto en estado *Borrador*.
- **Resultado esperado:** La petición `PATCH` devuelve estado HTTP `200` con la fila actualizada (`Prefer: return=representation`) y la tabla actualiza el estado a *Publicado*.
- **Evidencia:** ![Caso 1](./capturas/caso1.png)

## Caso 2: Persistencia tras recargar la página
- **Acción:** Recargar el navegador (`F5`) inmediatamente después del cambio anterior.
- **Resultado esperado:** Al consultar nuevamente Supabase mediante `GET`, el proyecto conserva el estado *Publicado*.
- **Evidencia:** ![Caso 2](./capturas/caso2.png)

## Caso 3: Rechazo por políticas RLS (sin permiso)
- **Acción:** Con sesión activa en la interfaz pero sin política `UPDATE` habilitada en Supabase, pulsar *«Pasar a Finalizado»*.
- **Resultado esperado:** Supabase responde `200` con un arreglo vacío `[]`. La interfaz no altera la copia local en la tabla y muestra el mensaje de error: *«Error: el proyecto no cambió (sin permiso o el estado ya había cambiado en otra pestaña).»*
- **Evidencia:** ![Caso 3](./capturas/caso3.png)

## Caso 4: Manejo de token vencido o alterado (HTTP 401)
- **Acción:** Alterar manualmente un carácter del token JWT dentro de `localStorage` (`virtualart.sesion`) y recargar la página.
- **Resultado esperado:** La petición inicial recibe `401`, la aplicación elimina la sesión corrupta, muestra el aviso *«Su sesión venció. Inicie sesión otra vez.»*, cambia el botón a *«Iniciar sesión»* y recarga los proyectos públicos.
- **Evidencia:** ![Caso 4](./capturas/caso4.png)

## Caso 5: Persistencia de filtro (`localStorage`) y borrador (`sessionStorage`)
- **Acción:** Seleccionar un estado en el filtro, escribir datos parciales en el formulario y recargar la pestaña (`F5`).
- **Resultado esperado:** Tanto el filtro seleccionado como los campos escritos en el formulario se restauran automáticamente tras la recarga.
- **Evidencia:** ![Caso 5](./capturas/caso5.png)