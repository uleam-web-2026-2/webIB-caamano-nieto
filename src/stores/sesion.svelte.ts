
import {
    leerSesion,
    guardarSesion,
    type SesionGuardada
} from '../lib/rest';

// Estado reactivo compartido
let sesionActual = $state<SesionGuardada | null>(
    leerSesion()
);

// Estado derivado
let autenticado = $derived(sesionActual !== null);

// Funciones y propiedades compartidas
export const sesion = {

    get usuario(): string | null {
        return sesionActual?.nombreUsuario ?? null;
    },

    get usuarioId(): string | null {
        return sesionActual?.usuarioId ?? null;
    },

    get correo(): string | null {
        return sesionActual?.correo ?? null;
    },

    get token(): string | null {
        return sesionActual?.token ?? null;
    },

    get autenticado(): boolean {
        return autenticado;
    },

    sincronizar() {
        sesionActual = leerSesion();
    },

    iniciar(datos: SesionGuardada) {
        guardarSesion(datos);
        sesionActual = datos;
    },

    cerrar() {
        guardarSesion(null);
        sesionActual = null;
    }
};
