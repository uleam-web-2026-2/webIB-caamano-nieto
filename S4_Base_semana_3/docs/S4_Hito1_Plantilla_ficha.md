# Hito 1 · Ficha del negocio

**Pareja:** Byron Caamaño · Jessika Nieto
**Paralelo:**  Aplicaciones para el Cliente Web B 
**Negocio en una línea:** Vende visibilidad y espacios de portafolio premium a artistas visuales, conectándolos directamente con compradores y coleccionistas.

## 1. Negocio de referencia
El negocio de referencia directo para Virtual Art es DeviantArt, la comunidad de arte en línea más grande de internet, fundada en el año 2000. Su propuesta de valor es ofrecer un ecosistema donde artistas visuales (digitales, fotógrafos, pintores) pueden exhibir su portafolio, interactuar y construir una audiencia.
¿Qué vende y a quién? Vende exposición, herramientas de personalización de portafolios y un espacio de networking creativo. Su público objetivo se divide en dos: creadores de arte (desde aficionados hasta profesionales) que buscan darse a conocer, y consumidores o coleccionistas de contenido visual.
¿Cómo cobra? Utiliza un modelo de negocio freemium. El registro es gratuito para asegurar volumen de usuarios, pero monetiza mediante suscripciones premium llamadas "Core Memberships". Los artistas pagan una cuota para obtener ventajas competitivas: mayor visibilidad en el algoritmo, cero comisiones al vender sus obras, métricas detalladas y perfiles personalizables.
Cifras declaradas: Angelo Sotira, su cofundador, construyó el negocio basándose en el volumen masivo de comunidad. Para cuando la plataforma fue adquirida por Wix en 2017 por 36 millones de dólares, DeviantArt reportaba más de 40 millones de miembros registrados y 325 millones de obras subidas, validando este modelo de negocio.

**Enlace:** https://www.deviantart.com/

## 2. Caso de contraste
Un negocio comparable que fracasó es Ello, una red social lanzada en 2014 enfocada exclusivamente en portafolios para artistas y diseñadores. Ello prometió ser un espacio libre de anuncios, apostando por un modelo de cobro "freemium" donde los creadores pagarían por características premium para destacar. Sin embargo, se estancó y cerró definitivamente en 2023.

La hipótesis de su fracaso radica en una desconexión crítica entre su modelo de ingresos y el mercado objetivo. Al no tener anuncios, dependieron de inversores para mantener los servidores, pero no lograron convencer a los artistas de pagar. ¿La razón de fondo? Faltaba el mercado consumidor. Ello atrajo a creadores publicando obras, pero no atrajo a compradores, coleccionistas ni público general. Sin una audiencia externa, la "visibilidad" no generaba ventas.

Para que Virtual Art triunfe cobrando a los artistas por darse a conocer, su mayor desafío será invertir activamente en atraer tráfico de clientes dispuestos a comprar o contratar; si solo hay artistas mirándose entre sí, dejarán de pagar la suscripción.
Fuente: https://startupobituary.com/p/ello


## 3. Adaptación al Ecuador
1. Baja adopción de pagos recurrentes automatizados: Gran parte de la población no tiene tarjeta de crédito o desconfía de dejarla vinculada para débitos automáticos, prefiriendo el uso de transferencias directas o billeteras digitales locales (como Deuna o PayPhone). Esto ocurre a nivel nacional, especialmente fuera de los estratos de mayores ingresos, y tiene el efecto de dificultar el cobro automático de la mensualidad, arriesgando la retención de los artistas en la plataforma.
2. Logística costosa y riesgosa para envíos frágiles: El envío de obras de arte físicas (pinturas en lienzo, fotografías enmarcadas, cerámicas) por servicios de courier tradicional suele ser costoso y no siempre garantiza el cuidado de objetos delicados. Esto pasa en los envíos interprovinciales (por ejemplo, de un artista en Manabí a un comprador en Quito), y tiene el efecto de encarecer significativamente el costo final para el cliente y generar desconfianza por daños durante el transporte. 
3. Poder adquisitivo y presupuesto limitado para herramientas digitales: El presupuesto promedio que un artista emergente ecuatoriano puede destinar a suscripciones de plataformas web es bajo en comparación con estándares de Estados Unidos o Europa. Esto se da en todo el país, y tiene el efecto de que si se utiliza un precio internacional (por ejemplo, $15 o $20 dólares mensuales), la plataforma resultará inaccesible para la gran mayoría, limitando drásticamente la base de usuarios de pago.

Qué cambió en el modelo por estas restricciones:
El modelo de cobro y operación de Virtual Art tuvo que localizarse. Primero, a nivel de desarrollo web, se descartó usar solo Stripe/PayPal y se integraron métodos de pago locales (transferencias bancarias validadas y botones de pago nacionales como Kushki o PayPhone). Segundo, se ajustó el modelo de precios a una suscripción de "micropagos" (un costo mensual mucho más bajo y accesible a la realidad ecuatoriana). Finalmente, para resolver el problema logístico, la plataforma implementó un filtro de geolocalización para incentivar el trato directo o "entrega en persona" entre artistas y compradores de la misma ciudad, reduciendo la dependencia de envíos interprovinciales.

## 4. Modelo de datos
### Entidad: Usuarios


Atributo|Tipo|Obligatorio|Ejemplo
nombre_usuaro|texto|Sí|"""byron_art99"""
correo_electronico|texto|Sí|"""byron@email.com"""
pais_residencia|texto|Sí|"""Ecuador"""
rol_principal|"uno de: (Artista, Coleccionista, Admin)"|Sí|"""Artista"""
biografia|texto|No|"""Pintor digital de Guayaquil..."""|
fecha_registro|fecha|Sí|2026-10-01|

### Entidad: Obra

Atributo|Tipo|Obligatorio|Ejemplo|
titulo|texto|Sí|"""Atardecer en los Andes"""|
descripcion|texto|No|"""Ilustración digital usando Procreate."""|
categoria|"uno de: (Pintura, Fotografía, Arte Digital, Escultura)"|Sí|"""Arte Digital"""|
url_archivo|texto|Sí|"""https://storage.../obra1.jpg"""|
precio_venta|número decimal|No|150.50|
artista_id|referencia a Usuario|Sí|(ID del Usuario creador)|
fecha_publicacion|fecha y hora|Sí|2026-10-01 15:30:00|


### Entidad: suscripcion  

Atributo|Tipo|Obligatorio|Ejemplo|
usuario_id|referencia a Usuario|Sí|(ID del Usuario)|
plan|"uno de: (Freemium, Pro_Mensual, Pro_Anual)"|Sí|"""Pro_Mensual"""|
metodo_pago,"uno de: (Tarjeta, Deuna, PayPhone, Transferencia)",Sí,"""Deuna"""
fecha_inicio|fecha|Sí|2026-10-01|
renovacion_activa|sí/no|Sí|sí|



### Entidad: Comentario

Atributo|Tipo|Obligatorio|Ejemplo
texto_comentario|texto|Sí|"""¡Increíble uso de los colores!"""
obra_id|referencia a Obra|Sí|(ID de la Obra comentada)
autor_id|referencia a Usuario|Sí|(ID del Usuario que comenta)
fecha_creacion|fecha y hora|Sí|2026-10-01 16:05:00

### Relaciones
Entidades,Cardinalidad,Frase
Usuario - Obra,1 a N,Un Usuario (artista) publica cero o muchas Obras.
Usuario - Suscripcion,1 a 1,Un Usuario tiene una única Suscripción activa a la vez.
Obra - Comentario,1 a N,Una Obra recibe cero o muchos Comentarios.
Usuario - Comentario,1 a N,Un Usuario escribe cero o muchos Comentarios.



### Diagrama del modelo completo

erDiagram
    USUARIO ||--o{ OBRA : "publica"
    USUARIO ||--|| SUSCRIPCION : "contrata"
    USUARIO ||--o{ COMENTARIO : "escribe"
    OBRA ||--o{ COMENTARIO : "recibe"

    USUARIO {
        string nombre_usuario
        string correo_electronico
        string pais_residencia
        string rol_principal
        string biografia
        date fecha_registro
    }
    OBRA {
        string titulo
        string descripcion
        string categoria
        string url_archivo
        float precio_venta
        datetime fecha_publicacion
    }
    SUSCRIPCION {
        string plan
        string metodo_pago
        date fecha_inicio
        boolean renovacion_activa
    }
    COMENTARIO {
        string texto_comentario
        datetime fecha_creacion
    }

Decisión discutible del modelo y por qué la tomamos:
Unificar a "Artistas" y "Coleccionistas" en una sola entidad Usuario (diferenciados solo por el atributo rol_principal), en lugar de crear dos tablas separadas. Esta decisión es discutible porque un artista y un comprador tienen comportamientos distintos en la plataforma. Sin embargo, la tomamos basándonos en el comportamiento real de comunidades como DeviantArt: la línea entre creador y consumidor es muy fina. Un coleccionista puede decidir empezar a subir su propio arte eventualmente, y un artista a menudo compra obras de sus colegas. Separarlos en dos tablas obligaría a los usuarios a crear dos cuentas distintas, arruinando la experiencia de usuario y fragmentando la comunidad. Además, centralizar los usuarios facilita el manejo de la entidad Suscripcion.

## 5. Máquina de estados

Estado| Qué significa
pendiente (inicial)| "El usuario solicitó el plan Pro y envió el comprobante de pago local (Deuna/Transferencia), pero el sistema o un administrador aún no lo aprueba."
activa|"El pago fue validado. El usuario tiene acceso a los beneficios premium (mayor visibilidad, cero comisiones)."
suspendida|"Llegó la fecha de corte mensual y no se ha registrado el pago de renovación. El usuario pierde temporalmente sus beneficios Pro, volviendo al modelo Freemium."
cancelada|"La suscripción terminó definitivamente, ya sea por decisión voluntaria del usuario o por estar demasiado tiempo en estado suspendido."

De|A|Quién la hace|Condición
pendiente|activa|Administrador / Sistema|Se verifica que los fondos de la transferencia o pago QR ingresaron a la cuenta.
pendiente|cancelada|Administrador / Sistema|El comprobante enviado es inválido o el pago fue rechazado.
activa|suspendida|Sistema (Automático)|Llega la fecha de vencimiento y no hay un pago de renovación registrado.
suspendida|activa|Administrador / Sistema|El usuario envía un nuevo pago válido para ponerse al día.
activa / suspendida|cancelada|Usuario / Sistema|"El usuario hace clic en ""Cancelar"" o el sistema la cancela tras 30 días de suspensión."

Transición prohibida y por qué:
De cancelada a activa. Una vez que una suscripción se cancela definitivamente, el registro se cierra de forma permanente. Si el usuario desea volver a tener beneficios Pro en el futuro, el sistema debe crear un nuevo registro de suscripción (nuevo ID, nueva fecha de inicio). Permitir reactivar una suscripción cancelada arruinaría el historial contable y las métricas financieras de la plataforma, ya que mezclaría periodos de pago antiguos con nuevos.

### Diagrama de estados
stateDiagram-v2
    [*] --> pendiente
    pendiente --> activa : Se aprueba el pago
    pendiente --> cancelada : Pago inválido o rechazado
    activa --> suspendida : Caduca el mes sin renovación
    suspendida --> activa : Usuario paga el atraso
    activa --> cancelada : Usuario decide cancelar
    suspendida --> cancelada : Usuario cancela o expira tiempo límite
    cancelada --> [*]
    
    note right of cancelada
        Transición prohibida:
        De cancelada NO se vuelve a activa.
        Se exige crear una suscripción nueva.
    end note


## 6. Roles y permisos

Acción|Artista (Usuario)|Administrador
Ver obras en la galería|todos|todos
Publicar nuevas obras|sí|no
Editar y eliminar obras|solo las suyas|todos
Escribir comentarios|sí|sí
Eliminar comentarios|solo los suyos|todos
Aprobar pagos manuales (Deuna/Transferencia)|no|todos
Cancelar estado de suscripción|solo la suya|todas


## 7. Mapa de vistas por rol

Vista|Rol|Qué datos muestra|Acciones|Cómo se ve el estado
Panel de Control de Suscripciones (Listado)|Administrador|"Lista de usuarios que solicitaron el plan, comprobantes adjuntos (imágenes), fechas de solicitud."|"Aprobar pago, Rechazar pago, Suspender."|"Una columna en la tabla con texto explícito: ""Pendiente"", ""Activa"", ""Cancelada""."
Detalle de Mi Suscripción (Detalle del registro)|Artista|"Plan contratado, método de pago usado, fecha de próximo corte, historial de pagos."|"Renovar suscripción, Cancelar definitivamente."|"Tarjeta superior con texto destacado: ""Tu estado actual es: SUSPENDIDA""."
Checkout / Mejora a Pro (Formulario creador)|Artista|"Código QR de Deuna, datos de cuenta bancaria, campo para cargar imagen (comprobante)."|"Subir foto del comprobante, Enviar solicitud."|"Pantalla de confirmación con el texto: ""Estado de orden: PENDIENTE de revisión""."
Galería Principal / Feed (Vista general)|Todos|"Mosaico (grid) de obras subidas, título, autor, insignia ""Pro"" en los artistas destacados."|"Hacer clic para ver obra, Comentar, Filtrar."|(No aplica estado de suscripción aquí).
Formulario de Publicación|Artista|"Campos de texto para título, descripción, selector de categoría, carga de archivo."|"Guardar borrador, Publicar."|(No aplica estado de suscripción aquí).

## 8. Declaración de IA


<!-- Qué herramienta y para qué sección. Si no usaron ninguna, díganlo. -->
