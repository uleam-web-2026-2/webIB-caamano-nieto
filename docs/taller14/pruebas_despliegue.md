
# Semana 14 - Pruebas del cliente y despliegue estático

## 1. Información del proyecto

- Proyecto: Virtual Art.
- Rama de trabajo: taller14.
- Tecnologías: Svelte, TypeScript, Vite y Supabase.
- Herramienta de pruebas: Vitest.
- Plataforma de despliegue: Render.
- URL: https://virtual-art-caamano-nieto.onrender.com/

## 2. Objetivo

Comprobar las reglas de negocio mediante pruebas unitarias
y publicar la aplicación como un sitio estático accesible
desde diferentes dispositivos.

## 3. Pruebas unitarias

Se implementaron 24 pruebas unitarias distribuidas en dos
archivos.

### 3.1. Transiciones de estado

Archivo: src/lib/estado.test.ts

Se realizaron 12 pruebas para comprobar las transiciones
permitidas, las transiciones incorrectas y los nombres
de los estados.

Las transiciones permitidas son:

- Borrador a publicado.
- Publicado a finalizado.

No se permite retroceder, saltar o repetir estados.

### 3.2. Validaciones del formulario

Archivo: src/lib/validaciones.test.ts

Se separó la lógica de validación del componente
Formulario.svelte en el archivo src/lib/validaciones.ts.

Se realizaron 12 pruebas para comprobar:

- Títulos vacíos o con espacios.
- Longitud mínima y máxima del título.
- Tipo de arte obligatorio.
- Longitud máxima de la descripción.
- Registro con datos válidos.
- Casos límite.

Las pruebas no dependen de Supabase, de la conexión
a internet ni de la interfaz gráfica.

## 4. Resultados

| Comprobación | Resultado |
|---|---|
| Pruebas de estados | 12 aprobadas |
| Pruebas de validaciones | 12 aprobadas |
| Total de pruebas | 24 aprobadas |
| npm run check | Correcto |
| npm run build | Correcto |

Archivos de evidencia:

- [Resultados de Vitest](test.txt)
- [Comprobación de código](check.txt)
- [Compilación](build.txt)

## 5. Seguridad

Se verificó que las tres tablas de Supabase tengan
Row Level Security (RLS) activado.

- dinamicas.
- proyectos.
- versiones_proyecto.

Los usuarios anónimos pueden consultar los proyectos
y las dinámicas.

Los usuarios autenticados pueden crear y actualizar
proyectos según las políticas existentes.

Las versiones de proyectos únicamente pueden consultarse
cuando están marcadas como visibles públicamente.

El archivo .env está excluido del repositorio mediante
.gitignore.

Se creó .env.example como plantilla de configuración,
sin incluir valores de las credenciales.

Como limitación actual, cualquier usuario autenticado
puede actualizar proyectos y los borradores son públicos.
Las transiciones de estado se controlan desde el cliente.

## 6. Despliegue estático

Se utilizó Render para publicar la aplicación directamente
desde el repositorio académico de GitHub.

Configuración:

| Parámetro | Valor |
|---|---|
| Tipo de servicio | Static Site |
| Rama | taller14 |
| Node.js | 24.18.0 |
| Build Command | npm ci && npm run build |
| Publish Directory | dist |

Se configuraron las variables de entorno necesarias
para establecer la conexión con Supabase.

La aplicación utiliza enrutamiento hash, por lo que
no necesita una página de respaldo para sus rutas.

## 7. Pruebas del sitio publicado

| Comprobación | Resultado |
|---|---|
| Carga de la aplicación | Correcto |
| Consulta de proyectos | Correcto |
| Filtro de estados | Correcto |
| Detalle de proyectos | Correcto |
| Navegación entre pantallas | Correcto |
| Inicio de sesión | Correcto |
| Validación del formulario | Correcto |
| Registro de proyectos | Correcto |
| Cambio de estado | Correcto |
| Recarga de rutas | Correcto |
| Acceso desde dispositivos móviles | Correcto |
| Funcionamiento sin conexión en vistas almacenadas | Correcto |

## 8. Evidencias

### Despliegue exitoso en Render

![Render Live](capturas/render_live.jpg)

### Aplicación desde el navegador

![Virtual Art Web](capturas/virtual_art_web.jpg)

### Aplicación desde un dispositivo móvil

![Virtual Art Móvil](capturas/virtual_art_movil.jpg)

## 9. Conclusión

Las pruebas unitarias permitieron comprobar las reglas
de negocio de Virtual Art sin depender de la interfaz
gráfica ni de servicios externos.

El despliegue estático permitió publicar la aplicación
conservando las funcionalidades desarrolladas durante
las semanas anteriores.

La aplicación puede continuar actualizándose desde
el repositorio académico de GitHub.

## 10. Uso de inteligencia artificial

Se utilizó ChatGPT como herramienta de apoyo para
configurar el despliegue y preparar la documentación.

Las comprobaciones y pruebas de funcionamiento fueron
realizadas por el estudiante.
