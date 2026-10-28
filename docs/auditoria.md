# Auditoría de accesibilidad — Virtual Art

## 1. Objetivo

Evaluar la accesibilidad de la pantalla de proyectos artísticos de Virtual Art mediante Lighthouse y comprobar las mejoras realizadas durante la Semana 4.

## 2. Resultados de Lighthouse

| Evaluación | Puntuación |
|---|---|
| Auditoría inicial | 91/100 |
| Auditoría final | 95/100 |
| Mejora | +4 puntos |

La auditoría final cumple con el mínimo de 90 puntos establecido para el taller.

## 3. Barreras de accesibilidad

### Barrera 1: Tamaño y separación de elementos interactivos

**Problema:** Lighthouse identificó que algunos elementos interactivos no tienen suficiente tamaño o separación.

**Consecuencia:** Las personas que utilizan pantallas táctiles pueden tener dificultades para seleccionar correctamente los enlaces.

**Estado:** Pendiente de mejora. Se recomienda aumentar el área de interacción de los enlaces y su separación.

### Barrera 2: Identificación de errores en el formulario

**Problema abordado:** Los campos obligatorios necesitan mensajes claros que expliquen cómo corregir una entrada incorrecta.

**Solución:** Se incorporaron mensajes de error asociados mediante `aria-describedby`, junto con `aria-invalid="true"` para representar el estado de error.

**Consecuencia:** Los lectores de pantalla pueden identificar el campo y comunicar su mensaje de error.

## 4. Mejoras implementadas

- Se configuró el idioma español mediante `lang="es"`.
- Se estableció el título de la página como Virtual Art.
- Se asociaron etiquetas `label` a los campos del formulario.
- Se identificaron los campos obligatorios con `required`.
- Se incorporaron mensajes de error mediante `aria-describedby`.
- Se mantuvieron los estados Borrador, Publicado y Finalizado mediante texto.
- Se agregó un indicador visual de foco para la navegación con teclado.

## 5. Pruebas manuales

Se comprobó la navegación utilizando la tecla Tab, sin depender del mouse.

También se verificó mediante las herramientas de accesibilidad de Chrome que los mensajes de error estaban asociados a sus respectivos campos.

## 6. Conclusión

Virtual Art mejoró su puntuación de accesibilidad de 91 a 95 puntos después de incorporar el formulario y aplicar las correcciones correspondientes.

Aunque se alcanzó la puntuación requerida, todavía es necesario mejorar el tamaño y la separación de algunos elementos interactivos.

## 7. Evidencias

- `docs/auditoria_antes.html`
- `docs/auditoria_despues.html`