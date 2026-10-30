# Hito 2 — Virtual Art

**Asignatura:** Cliente Web  
**Proyecto:** Virtual Art — Comunidad artística  
**Base de datos:** Supabase (PostgreSQL)  
**Tecnologías:** Svelte 5, TypeScript y Supabase

## 1 · Tablas

El sistema Virtual Art utiliza tres tablas relacionadas.

### Tabla: dinamicas

Almacena las dinámicas creativas en las que pueden participar los artistas.

- `id`: identificador principal.
- `nombre`: nombre de la dinámica.
- `descripcion`: explicación de la actividad.
- `creado_en`: fecha de creación.

### Tabla: proyectos

Almacena los proyectos artísticos registrados.

- `id`: identificador principal.
- `titulo`: título del proyecto.
- `tipo_arte`: categoría artística.
- `descripcion`: descripción del proyecto.
- `estado`: borrador, publicado o finalizado.
- `dinamica_id`: clave foránea hacia `dinamicas.id`.
- `creado_en`: fecha de creación.

### Tabla: versiones_proyecto

Permite conservar diferentes versiones de un proyecto artístico.

- `id`: identificador principal.
- `proyecto_id`: clave foránea hacia `proyectos.id`.
- `numero_version`: número de la versión.
- `titulo`: título de la versión.
- `descripcion`: descripción de los cambios.
- `visible_publicamente`: indica si la versión puede consultarse públicamente.
- `creado_en`: fecha de creación.

### Relaciones

- Una dinámica puede tener varios proyectos.
- Un proyecto puede tener varias versiones.
- Cada versión pertenece a un proyecto.

El esquema completo está documentado en
`docs/hito2_esquema.sql`.

Los tipos TypeScript están definidos en `src/tipos.ts`.

## 2 · Vista × consulta

| Vista | Tabla consultada | Operación | Filtro o relación |
|---|---|---|---|
| Listado de proyectos | proyectos | SELECT | Orden por `id` ascendente |
| Listado con dinámica | proyectos y dinamicas | SELECT | Relación `dinamica_id` |
| Detalle del proyecto | proyectos y dinamicas | SELECT | `id` del proyecto seleccionado |
| Opciones del formulario | dinamicas | SELECT | Orden por `id` |
| Registro de proyecto | proyectos | INSERT | Requiere usuario autenticado |

### Consulta del listado

```typescript
const { data, error } = await supabase
    .from('proyectos')
    .select(`
        id,
        titulo,
        tipo_arte,
        descripcion,
        estado,
        dinamica_id,
        dinamicas!proyectos_dinamica_id_fkey (
            id,
            nombre
        )
    `)
    .order('id', { ascending: true });
```

### Consulta del detalle

```typescript
const { data, error } = await supabase
    .from('proyectos')
    .select(`
        id,
        titulo,
        tipo_arte,
        descripcion,
        estado,
        dinamicas!proyectos_dinamica_id_fkey (
            id,
            nombre,
            descripcion
        )
    `)
    .eq('id', id)
    .single();
```

### Inserción de un proyecto

El formulario valida los datos antes de realizar la petición.

Si la validación falla, no se envía la solicitud.

Si los datos son válidos, se realiza un INSERT en
`public.proyectos`.

Supabase aplica las políticas RLS para autorizar o
rechazar la operación.

## 3 · Matriz rol × tabla × operación

Roles considerados:

- Visitante: usuario sin sesión.
- Artista: usuario autenticado.
- Administrador: rol previsto para una etapa posterior.

| Tabla | Rol | SELECT | INSERT | UPDATE | DELETE |
|---|---|---|---|---|---|
| dinamicas | Visitante | Sí | No | No | No |
| dinamicas | Artista | Sí | No | No | No |
| proyectos | Visitante | Sí | No | No | No |
| proyectos | Artista | Sí | Sí | No | No |
| versiones_proyecto | Visitante | Solo públicas | No | No | No |
| versiones_proyecto | Artista | Solo públicas | No | No | No |

### Políticas implementadas

1. `Leer dinamicas`: permite SELECT a visitantes y usuarios autenticados.
2. `Leer proyectos`: permite SELECT a visitantes y usuarios autenticados.
3. `Crear proyectos autenticados`: permite INSERT únicamente a usuarios autenticados.
4. `Leer versiones publicas`: permite SELECT de versiones con `visible_publicamente = true`.

Las operaciones UPDATE y DELETE no están habilitadas
para los roles del cliente en esta etapa.

El rol de administrador es una propuesta futura y
todavía no tiene políticas propias implementadas.

## 4 · Usuario de ejemplo

Para demostrar la autenticación se utiliza un usuario
de prueba creado en Supabase Authentication.

**Ejemplo ficticio de credenciales:**

- Correo: `artista.demo@example.com`
- Contraseña ilustrativa: `EjemploNoReal2026!`

Estas credenciales son únicamente ilustrativas.
No corresponden necesariamente a una cuenta existente
y no deben utilizarse como datos reales de acceso.

### Prueba sin sesión

1. Cerrar sesión.
2. Completar correctamente el formulario.
3. Pulsar "Registrar proyecto".
4. Supabase rechaza la operación por falta de autorización.
5. La aplicación muestra un mensaje indicando que se
   debe iniciar sesión.

### Prueba con sesión

1. Iniciar sesión con el usuario de prueba real.
2. Completar correctamente el formulario.
3. Pulsar "Registrar proyecto".
4. Supabase permite la inserción.
5. La aplicación muestra un mensaje de éxito.
6. El listado se actualiza y muestra el nuevo proyecto.

## 5 · Recuadro de cumplimiento

### Base de datos

- [x] Tablas relacionadas creadas en Supabase.
- [x] Datos de ejemplo registrados.
- [x] Claves primarias y foráneas definidas.
- [x] Políticas RLS habilitadas.
- [x] Esquema SQL documentado.

### Aplicación web

- [x] Listado de proyectos obtenido desde Supabase.
- [x] Detalle de proyecto con datos relacionados.
- [x] Estados de carga y error visibles.
- [x] Validación del formulario antes del envío.
- [x] Mensajes de error junto a los campos.
- [x] Conservación de datos ante validación incorrecta.
- [x] Inicio y cierre de sesión.
- [x] Rechazo del registro sin autenticación.
- [x] Registro exitoso con autenticación.
- [x] Actualización del listado tras registrar.
- [x] Verificación con `npm run check`.
- [x] Verificación con `npm run build`.

### Evidencias y entrega

- [ ] Capturas de las cuatro demostraciones organizadas.
- [ ] Comprobación de HTTP 200 en listado y detalle.
- [ ] Comprobación de ausencia de INSERT con datos inválidos.
- [ ] Subida de todos los archivos a GitHub.
- [ ] Verificación del repositorio remoto.

### Uso de inteligencia artificial

Se utilizó ChatGPT como apoyo para la implementación
y revisión de componentes Svelte, consultas a Supabase,
validaciones, autenticación y documentación técnica.

Las pruebas de funcionamiento se realizaron en el
entorno local del proyecto Virtual Art.