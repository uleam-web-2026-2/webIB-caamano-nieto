# Hito 1 · Ficha del negocio

**Pareja:** Nombre Apellido · Nombre Apellido
**Paralelo:** Aplicaciones Web I B / Aplicaciones para el Cliente Web B (dejen solo el suyo)
**Negocio en una línea:** (qué vende, a quién)

<!-- Borren todos los comentarios como este antes de entregar. No cambien los títulos de las secciones. -->

## 1. Negocio de referencia

<!-- Caso de Starter Story: qué vende, a quién, cómo cobra y qué cifras declara el fundador. 120 a 200 palabras. -->

**Enlace:** (video o artículo)

## 2. Caso de contraste

<!-- Un negocio comparable que fracasó o se estancó, y su hipótesis sobre por qué. La hipótesis señala una diferencia de fondo (modelo de cobro, costos, mercado), no una anécdota. 100 a 180 palabras. -->

**Fuente:** (enlace)

## 3. Adaptación al Ecuador

<!-- Al menos tres restricciones concretas. Cada una dice qué pasa, dónde y qué efecto tiene. -->

1. 
2. 
3. 

**Qué cambió en el modelo por estas restricciones:** 

## 4. Modelo de datos

<!-- Tipos permitidos: texto · número entero · número decimal · fecha · fecha y hora · sí/no · uno de: (lista cerrada) · referencia a otra entidad -->

<!-- Va UNA TABLA POR CADA ENTIDAD DEL PRODUCTO, no solo por las dos del mínimo.
     Copien y peguen el bloque «### Entidad: …» tantas veces como entidades tengan. -->

### Entidad: NombreDeLaEntidad1

| Atributo | Tipo | Obligatorio | Ejemplo |
|----------|------|-------------|---------|
|          |      |             |         |

### Entidad: NombreDeLaEntidad2

| Atributo | Tipo | Obligatorio | Ejemplo |
|----------|------|-------------|---------|
|          |      |             |         |

### Entidad: NombreDeLaEntidad3

| Atributo | Tipo | Obligatorio | Ejemplo |
|----------|------|-------------|---------|
|          |      |             |         |

### Relaciones

<!-- Una fila por cada relación del modelo. -->

| Entidades | Cardinalidad | Frase |
|-----------|--------------|-------|
|           |              |       |
|           |              |       |
|           |              |       |

### Diagrama del modelo completo

<!-- Todas las entidades del producto, con sus atributos y las cardinalidades. Dos opciones:
     (a) escribirlo aquí en Mermaid, como el ejemplo de abajo: GitHub lo dibuja solo;
     (b) hacerlo en draw.io, dbdiagram.io o similar, exportarlo como imagen a docs/hito1_modelo.png
         y enlazarlo aquí con: ![Modelo](hito1_modelo.png)
     Puede ser entidad-relación o de clases. Borren el ejemplo y pongan el suyo. -->

```mermaid
erDiagram
    TICKET ||--o{ COMENTARIO : "tiene"
    USUARIO ||--o{ TICKET : "registra"
    TICKET {
        int numero
        string asunto
        string estado
        datetime creado
    }
    COMENTARIO {
        string texto
        datetime creado
    }
    USUARIO {
        string nombre
        string rol
    }
```

**Decisión discutible del modelo y por qué la tomamos:** 

## 5. Máquina de estados

**Entidad con estados:** 

| Estado | Qué significa |
|--------|---------------|
| (inicial) |            |
|        |               |
|        |               |

| De | A | Quién la hace | Condición |
|----|---|---------------|-----------|
|    |   |               |           |

**Transición prohibida y por qué:** 

### Diagrama de estados

<!-- El mismo contenido de las dos tablas, dibujado. Igual que el diagrama del modelo: aquí en
     Mermaid, o como imagen en docs/hito1_estados.png enlazada con ![Estados](hito1_estados.png).
     Borren el ejemplo y pongan el suyo. -->

```mermaid
stateDiagram-v2
    [*] --> abierto
    abierto --> en_proceso : agente toma el ticket
    en_proceso --> resuelto : agente registra la solución
    resuelto --> [*]
    note right of resuelto
        De resuelto no se vuelve a abierto:
        si el problema regresa, se abre un ticket nuevo.
    end note
```


## 6. Roles y permisos

<!-- En cada celda: no · sí · todos · solo los suyos -->

| Acción | Rol 1 | Rol 2 |
|--------|-------|-------|
|        |       |       |

## 7. Mapa de vistas por rol

<!-- Entre cuatro y seis vistas. Las cuatro que no pueden faltar: el listado de la entidad con
     estados, el detalle de un registro, el formulario que lo crea o cambia su estado, y una vista
     propia del otro rol. El estado se muestra con texto, no solo con color. -->

| Vista | Rol | Qué datos muestra | Acciones | Cómo se ve el estado |
|-------|-----|-------------------|----------|----------------------|
|       |     |                   |          |                      |
|       |     |                   |          |                      |
|       |     |                   |          |                      |
|       |     |                   |          |                      |

**Vistas ya maquetadas en el repositorio y en qué archivo:** 

## 8. Declaración de IA

<!-- Qué herramienta y para qué sección. Si no usaron ninguna, díganlo. -->
