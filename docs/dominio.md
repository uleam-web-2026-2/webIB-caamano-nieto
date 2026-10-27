# Dominio del proyecto — Virtual Art

## 1. Descripción del negocio

Virtual Art es una comunidad web artística donde los usuarios pueden compartir sus proyectos, descubrir las creaciones de otros artistas y participar en dinámicas creativas basadas en temáticas o paletas de colores.

## 2. Entidades principales

**Proyecto artístico:** representa una creación publicada o preparada por un artista. Tiene un nombre, tipo de arte, dinámica asociada y estado.

**Dinámica:** representa un reto creativo en el que los usuarios pueden participar mediante sus proyectos artísticos.

**Relación:** una dinámica puede tener varios proyectos artísticos asociados.

## 3. Estados del proyecto artístico

- **Borrador:** el proyecto todavía está en preparación.
- **Publicado:** el proyecto está disponible para que otros usuarios lo vean.
- **Finalizado:** el artista ha marcado el proyecto como terminado.

Flujo de estados: Borrador → Publicado → Finalizado.

No se permite pasar directamente de Finalizado a Borrador.

## 4. Roles del sistema

**Artista:** puede crear proyectos artísticos, consultar sus proyectos y participar en dinámicas creativas.

**Participante:** puede explorar proyectos artísticos y participar en las dinámicas disponibles.

## 5. Vista principal del listado

**Rol:** Artista.

**Pregunta que responde:** ¿Cuáles son mis proyectos artísticos y en qué estado se encuentran?

**Columnas:** Proyecto, Tipo de arte, Dinámica, Estado y Acción.

**Acción disponible:** Ver el proyecto artístico.

## 6. Proyectos de ejemplo

| Proyecto | Tipo de arte | Dinámica | Estado |
|---|---|---|---|
| Atardecer en Manta | Ilustración digital | Colores del océano | Borrador |
| Naturaleza urbana | Fotografía | Ciudad en verde | Publicado |
| Raíces del Ecuador | Pintura | Colores de mi tierra | Finalizado |

## 7. Referencias del Hito 1

Conservar aquí los enlaces existentes a la ficha técnica y a las diapositivas del Hito 1.