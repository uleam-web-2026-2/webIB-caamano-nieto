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

## Semana 10: Dónde vive cada cosa

| Dato | Dónde vive | Clave / Ubicación | Motivo de la decisión |
| :--- | :--- | :--- | :--- |
| Proyectos y estados | Base de datos (Supabase) | Tabla `proyectos` | Es la fuente de verdad compartida; siempre se escribe primero aquí mediante `PATCH` antes de actualizar la vista. |
| Sesión de usuario | `localStorage` | `virtualart.sesion` | Permite que el token JWT y el correo sobrevivan al recargar la página o cerrar la pestaña hasta que el usuario cierre sesión o el token expire (`401`). |
| Filtro del listado | `localStorage` | `virtualart.filtro` | Guarda la preferencia de visualización del usuario entre recargas, validando siempre que el valor leído sea un estado permitido. |
| Borrador del formulario | `sessionStorage` | `virtualart.borrador` | Protege el trabajo en curso si la pestaña se recarga por accidente, pero se aísla a la sesión de esa pestaña y se limpia al guardar o descartar. |

### Control de concurrencia («La copia vieja»)
Para evitar que una pestaña desactualizada sobrescriba cambios realizados en otra sesión simultánea, las peticiones `PATCH` incluyen tanto el identificador como el estado actual conocido por el cliente (`?id=eq.{id}&estado=eq.{estadoActual}`) junto con la cabecera `Prefer: return=representation`. Si otro cliente ya modificó el registro, Supabase devuelve `0` filas (`[]`), la interfaz bloquea la mutación local, notifica al usuario y recarga el estado real desde el servidor.