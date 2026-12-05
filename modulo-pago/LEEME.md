# Microfrontend de Pago — Virtual Art

Componente web independiente (`<modulo-pago>`) construido con **Lit** para procesar pagos simulados de proyectos artísticos sin compartir dependencias ni código de compilación con la aplicación principal en Svelte.

## Dirección publicada
* **Página de prueba independiente:** `https://modulo-pago-virtual-art.onrender.com/`
* **Script del módulo (ES Module):** `https://modulo-pago-virtual-art.onrender.com/modulo-pago.js`

## Contrato del componente

### Atributos de entrada
| Nombre | Tipo | Ejemplo | Descripción |
| :--- | :--- | :--- | :--- |
| `monto` | `number` | `25.00` | Costo del proyecto artístico en dólares antes de aplicar descuentos. |
| `pedido` | `string` | `proyecto-3` | Identificador único del proyecto artístico que se está pagando. |
| `cupon` | `string` | `BIENVENIDA10` | Código promocional obtenido desde redes sociales; vacío si no aplica. |

### Eventos de salida (`CustomEvent`)
| Nombre | Datos en `event.detail` | Cuándo se emite |
| :--- | :--- | :--- |
| `pago-completado` | `{ pedido, monto, cupon, referencia }` | Cuando la pasarela simulada aprueba el pago con la tarjeta `4242 4242 4242 4242`. |
| `pago-rechazado` | `{ pedido, motivo }` | Cuando la pasarela simulada rechaza la tarjeta `4000 0000 0000 0002` o los datos son inválidos. |

## Tarjetas de prueba
* **Aprobada:** `4242 4242 4242 4242` (cualquier fecha futura y CVC de 3 dígitos).
* **Rechazada:** `4000 0000 0000 0002`.
* **Cupón válido:** `BIENVENIDA10` (aplica un 10% de descuento).