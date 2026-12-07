# Hoja del Hito 3 — Virtual Art

**Universidad:** Universidad Laica Eloy Alfaro de Manabí.

**Asignatura:** Programación Web.

**Periodo:** 2026-2.

**Producto:** Virtual Art.

## 1. Direcciones y acceso

| Recurso | Dirección |
|---|---|
| Aplicación principal | https://virtual-art-caamano-nieto.onrender.com/ |
| Repositorio | https://github.com/uleam-web-2026-2/webIB-caamano-nieto |
| Módulo de pago | https://modulo-pago-virtual-art.onrender.com/ |
| Script del módulo | https://modulo-pago-virtual-art.onrender.com/modulo-pago.js |
| Registro de usuarios | Ventana de registro desde la página principal |
| Registro de proyectos | https://virtual-art-caamano-nieto.onrender.com/#/crear |
| Aviso de privacidad | https://virtual-art-caamano-nieto.onrender.com/privacidad.html |

### Usuarios de ejemplo

| Rol | Usuario ilustrativo | Permisos |
|---|---|---|
| Visitante | Sin cuenta | Consultar proyectos públicos. |
| Artista | artista@ejemplo.com | Registrar proyectos y gestionar sus propios proyectos. |
| Otro artista | artista2@ejemplo.com | Consultar proyectos ajenos, sin modificar su estado. |

Los correos son ilustrativos y no corresponden necesariamente a cuentas registradas. No se incluyen contraseñas reales.

Registro utilizado durante las comprobaciones de pago: proyecto con identificador 20. Un visitante u otro artista no puede modificar su estado.

## 2. Vista × consulta

| Vista | Consulta u operación | Ruta o acceso | Implementada |
|---|---|---|---|
| Listado | GET proyectos | #/ | Sí |
| Detalle | GET proyecto por ID | #/proyectos/:id | Sí |
| Registro de proyecto | POST proyectos | #/crear | Sí |
| Cambio de estado | PATCH proyectos | Listado y detalle | Sí |
| Dinámicas | GET dinamicas | Formulario | Sí |
| Inicio de sesión | Supabase Auth | Ventana de inicio de sesión | Sí |
| Registro de cuenta | Supabase Auth | Ventana de registro | Sí |
| Pago simulado | PATCH proyectos | Detalle del proyecto | Sí |
| Asistente de IA | POST functions/v1/asistente | Formulario | Sí |

Las vistas incorporan mensajes de carga, errores y ausencia de información según corresponda. Queda pendiente transcribir y verificar los textos exactos de cada vista.

## 3. Matriz rol × tabla × operación

| Tabla | Operación | Visitante | Artista propietario | Otro artista |
|---|---|---|---|---|
| proyectos | SELECT | Sí | Sí | Sí |
| proyectos | INSERT | No | Sí | Sí, como propietario del nuevo registro |
| proyectos | UPDATE | No | Sí | No |
| proyectos | DELETE | No | No | No |
| dinamicas | SELECT | Sí | Sí | Sí |

La seguridad se implementa mediante Row Level Security (RLS) en Supabase.

La aplicación comprueba la sesión y la propiedad del proyecto antes de permitir modificaciones.

Queda pendiente incorporar el esquema SQL actualizado y verificar la matriz completa contra las políticas vigentes.

## 4. La operación sin señal

**La operación:** Registrar un nuevo proyecto artístico en estado borrador, almacenándolo temporalmente en IndexedDB cuando no existe conexión a internet.

**Por qué esa:** Los artistas pueden registrar sus ideas y avances durante talleres o exposiciones donde la conexión sea limitada o inexistente.

**Por qué el pago no:** El pago simulado requiere conexión para validar la sesión y confirmar el cambio de estado en Supabase.

**Regla del conflicto:** Cada registro pendiente dispone de un identificador único de operación (`operacion_id`). Si la operación ya existe en Supabase, se conserva el registro del servidor y se elimina el pendiente local sin duplicar ni sobrescribir la información.

La sincronización automática se realiza al recuperar la conexión, utilizando la cuenta propietaria del registro pendiente.

**Evidencias:** [Pruebas offline](hito3/pruebas/pruebas_offline.md).

## 5. El contrato del módulo de pago

**Framework:** Lit.

El módulo se compila y publica independientemente de la aplicación principal desarrollada con Svelte.

### Atributos

| Nombre | Tipo | Ejemplo | Descripción |
|---|---|---|---|
| monto | Número | 25.00 | Costo original del proyecto. |
| pedido | Texto | proyecto-3 | Identificador del proyecto. |
| cupon | Texto | BIENVENIDA10 | Código promocional. |

### Eventos

| Nombre | Datos en detail | Cuándo se emite |
|---|---|---|
| pago-completado | pedido, monto, cupon, referencia | Cuando se aprueba el pago simulado. |
| pago-rechazado | pedido, motivo | Cuando se