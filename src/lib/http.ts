import { cabeceras, leerSesion } from './rest';
import { sesion } from '../stores/sesion.svelte';

export class SesionVencida extends Error {

    constructor() {
        super('Su sesión no es válida o ha vencido.');
        this.name = 'SesionVencida';
    }
}

export async function peticionRest(
    url: string,
    opciones: RequestInit = {}
): Promise<Response> {

    const tokenEnviado = leerSesion()?.token ?? null;

    const headers = new Headers(cabeceras());

    new Headers(opciones.headers).forEach((valor, clave) => {
        headers.set(clave, valor);
    });

    const respuesta = await fetch(url, {
        ...opciones,
        headers
    });

    if (respuesta.status === 401) {

        const tokenActual = leerSesion()?.token ?? null;

        if (tokenEnviado !== null) {

            if (tokenActual === tokenEnviado) {
                sesion.cerrar();
            }

            throw new SesionVencida();
        }
    }

    return respuesta;
}