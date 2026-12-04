# Hoja del Hito 3 - Virtual Art

## 4. La operación sin señal
**La operación:** Registrar un nuevo proyecto artístico (`proyectos`) en estado `borrador`, guardándolo en una cola local en IndexedDB cuando no hay conexión a internet.
**Por qué esa:** Los artistas suelen bocetar ideas, capturar obras o documentar avances en talleres o exposiciones donde la cobertura móvil es nula o intermitente, y necesitan registrar la obra al instante sin perder los datos.
**Por qué el pago no:** El pago involucra confirmación monetaria y un cambio de estado crítico (`finalizado` a `pagado`), lo que exige validar la sesión activa y registrar la transacción directamente en Supabase para evitar cobros duplicados o estados inconsistentes.
**La regla del conflicto (primera idea):** Si mientras el registro estuvo pendiente sin señal otro usuario o pestaña modificó el mismo proyecto en Supabase, prevalece el estado más reciente del servidor (la copia local antigua no sobrescribe cambios posteriores y se notifica al artista).

## 5. El contrato del módulo de pago
**Atributos**
| Nombre | Tipo | Ejemplo | Qué es |
| :--- | :--- | :--- | :--- |
| `monto` | número, en dólares | `25.00` | Costo del proyecto artístico antes de aplicar descuentos. |
| `pedido` | texto | `proyecto-3` | Identificador del proyecto artístico que se está pagando. |
| `cupon` | texto | `BIENVENIDA10` | Código promocional obtenido desde redes sociales; vacío si no aplica. |

**Eventos**
| Nombre | Qué datos lleva (`detail`) | Cuándo sale |
| :--- | :--- | :--- |
| `pago-completado` | `pedido`, `monto` (valor cobrado con descuento), `cupon` (código aplicado o `null`), `referencia` | Cuando la pasarela simulada aprueba la tarjeta de prueba (`4242...`). |
| `pago-rechazado` | `pedido`, `motivo` | Cuando la pasarela simulada rechaza la tarjeta (`4000...`) o los datos son inválidos. |

**Framework del módulo:** Lit (Web Component nativo, sin Svelte).
**El registro que se paga y su estado:** Un `proyecto` pasa de `finalizado` a `pagado`.