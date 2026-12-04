// El módulo de pago es otra aplicación, publicada en otra dirección.
// Se trae mientras la página corre, con un <script type="module">:
// no está entre las dependencias de npm de este proyecto.
export const URL_MODULO: string = import.meta.env.VITE_MODULO_PAGO_URL;

// Cuánto se espera antes de decir que el pago no está disponible.
const ESPERA_MS = 8000;

let cargando: Promise<void> | null = null;

// Resuelve cuando <modulo-pago> ya está definido. Falla si la dirección
// no responde, si no hay red o si tarda más de ESPERA_MS.
export function cargarModuloPago(): Promise<void> {
  if (customElements.get("modulo-pago")) return Promise.resolve();
  if (cargando) return cargando;
  cargando = new Promise<void>((listo, falla) => {
    if (!URL_MODULO) {
      falla(new Error("Falta VITE_MODULO_PAGO_URL en .env.local"));
      return;
    }
    const script = document.createElement("script");
    script.type = "module";
    script.src = URL_MODULO;
    script.onerror = () => falla(new Error("No cargó " + URL_MODULO));
    const reloj = setTimeout(
      () => falla(new Error("No respondió " + URL_MODULO)), ESPERA_MS);
    customElements.whenDefined("modulo-pago").then(() => {
      clearTimeout(reloj);
      listo();
    });
    document.head.append(script);
  });
  // Si falló, se deja intentar otra vez la próxima vez que se pida.
  cargando.catch(() => {
    cargando = null;
    document.querySelector('script[src="' + URL_MODULO + '"]')?.remove();
  });
  return cargando;
}
