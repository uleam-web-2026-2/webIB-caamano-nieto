const ID_MEDICION = 'G-Z9175PYQT0';

const CLAVE_CONSENTIMIENTO = 'virtualart.analitica';

type EventoAnalitica =
    'page_view' |
    'view_project' |
    'sign_up' |
    'login' |
    'create_project' |
    'ai_suggestion' |
    'begin_checkout' |
    'payment_completed' |
    'social_referral';

type Parametros = Record<
    string,
    string | number | boolean
>;

type VentanaAnalitica = Window & {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
    'ga-disable-G-Z9175PYQT0'?: boolean;
};

const ventana = window as VentanaAnalitica;

let iniciado = false;

// Obtener decisión del usuario
export function obtenerConsentimiento(): string | null {

    return localStorage.getItem(CLAVE_CONSENTIMIENTO);
}

// Comprobar consentimiento
export function tieneConsentimiento(): boolean {

    return obtenerConsentimiento() === 'aceptado';
}

// Cargar Google Analytics
export function iniciarAnalitica(): void {

    if (
        iniciado ||
        !tieneConsentimiento() ||
        !navigator.onLine
    ) {
        return;
    }

    ventana['ga-disable-G-Z9175PYQT0'] = false;

    ventana.dataLayer = ventana.dataLayer || [];

    ventana.gtag = function () {

        ventana.dataLayer?.push(arguments);
    };

    ventana.gtag('consent', 'default', {

        analytics_storage: 'granted',
        ad_storage: 'denied',
        ad_user_data: 'denied',
        ad_personalization: 'denied'
    });

    ventana.gtag('js', new Date());

    ventana.gtag('config', ID_MEDICION, {

        send_page_view: false,

        allow_google_signals: false,

        allow_ad_personalization_signals: false,

        page_location: location.origin + '/',

        page_referrer: '',

        page_title: 'Virtual Art'
    });

    const script = document.createElement('script');

    script.async = true;

    script.src =
        `https://www.googletagmanager.com/gtag/js?id=${ID_MEDICION}`;

    script.onerror = () => {

        iniciado = false;

        script.remove();
    };

    iniciado = true;

    document.head.appendChild(script);
}

// Guardar consentimiento
export function guardarConsentimiento(
    aceptar: boolean
): void {

    localStorage.setItem(
        CLAVE_CONSENTIMIENTO,
        aceptar ? 'aceptado' : 'rechazado'
    );

    ventana['ga-disable-G-Z9175PYQT0'] = !aceptar;

    if (aceptar) {

        iniciarAnalitica();
    }

    ventana.gtag?.('consent', 'update', {

        analytics_storage: aceptar
            ? 'granted'
            : 'denied',

        ad_storage: 'denied',

        ad_user_data: 'denied',

        ad_personalization: 'denied'
    });
}

// Obtener página sin datos personales
function obtenerPagina(ruta: string): string {

    if (ruta === '#/crear') {

        return 'crear-proyecto';
    }

    if (ruta.startsWith('#/proyectos/')) {

        return 'detalle-proyecto';
    }

    if (ruta === '#/') {

        return 'listado';
    }

    return 'otra-pagina';
}

// Registrar eventos
export function registrarEvento(
    evento: EventoAnalitica,
    parametros: Parametros = {}
): void {

    if (
        !tieneConsentimiento() ||
        !navigator.onLine
    ) {
        return;
    }

    iniciarAnalitica();

    if (!iniciado) return;

    const pagina = obtenerPagina(location.hash || '#/');

    try {

        ventana.gtag?.('event', evento, {

            ...parametros,

            page_location:
                location.origin + '/' + pagina,

            page_referrer: '',

            page_title: 'Virtual Art - ' + pagina,

            send_to: ID_MEDICION
        });

    } catch (error) {

        console.warn(
            'No se pudo registrar el evento:',
            error
        );
    }
}

// Registrar navegación
export function registrarPagina(
    ruta: string
): void {

    registrarEvento('page_view', {

        pagina: obtenerPagina(ruta)
    });
}